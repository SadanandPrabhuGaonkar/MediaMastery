// Builds the Strapi content model from the website's starting content. Run once; after that the model
// is edited in Strapi's Content-Type Builder (running this again overwrites those edits).
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const cms = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const web = resolve(cms, "../media-mastery-blocks");
const read = (f) => JSON.parse(readFileSync(`${web}/content/${f}`, "utf8"));
const save = (file, data) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n"); };

const shared = read("shared.json"), site = read("site.json");
const pages = readdirSync(`${web}/content`).filter((f) => !["shared.json", "site.json"].includes(f)).map(read);

const components = {}; // uid -> { fields }
const kebab = (s) => s.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
const collectionOf = { services: "service", figures: "figure", logos: "logo", works: "work" };

/** The fields shared by a set of objects of one kind. */
function fieldsOf(objects, prefix, skip = []) {
  const keys = [...new Set(objects.flatMap(Object.keys))].filter((k) => !skip.includes(k));
  return Object.fromEntries(keys.map((key) => {
    const all = objects.map((o) => o[key]);
    const values = all.filter((v) => v !== undefined && v !== null);
    const optional = values.length < all.length;
    return [key, { ...fieldFor(values, key, prefix), ...(optional ? { optional: true } : {}) }];
  }));
}

function fieldFor(values, key, prefix) {
  const [first] = values;
  if (first === undefined) { if (key === "video") return { k: "media" }; throw new Error(`no sample for ${prefix}.${key}`); }
  if (isObj(first) && "$ref" in first) return { k: "relation", to: collectionOf[first.$ref] };
  if (isObj(first) && "mime" in first) return { k: "media" };
  if (typeof first === "string") return { k: values.some((v) => v.length > 120 || v.includes("\n")) ? "text" : "string" };
  if (typeof first === "number") return { k: values.every(Number.isInteger) ? "integer" : "float" };
  if (typeof first === "boolean") return { k: "boolean" };
  if (Array.isArray(first)) {
    const items = values.flat();
    if (items.every((i) => typeof i === "string")) return { k: "lines" };
    if (items.every(Array.isArray)) return { k: "title" };
    return { k: "list", uid: component(`${prefix}-${kebab(key)}`, items) };
  }
  return { k: "one", uid: component(`${prefix}-${kebab(key)}`, values) };
}

function component(path, objects, uid) {
  uid ??= path.startsWith("site-") ? `site.${path.slice(5)}` : `parts.${path}`;
  components[uid] = { fields: fieldsOf(objects, path, ["__component", "id", "blocks"]) };
  return uid;
}

// blocks, including the ones nested inside the project page
const flat = pages.flatMap((p) => p.blocks.flatMap((b) => [b, ...(b.blocks ?? [])]));
const nested = [...new Set(pages.flatMap((p) => p.blocks.flatMap((b) => (b.blocks ?? []).map((x) => x.__component))))];
const types = [...new Set(flat.map((b) => b.__component))];
for (const type of types) component(type.slice(7), flat.filter((b) => b.__component === type), type);

const collections = Object.fromEntries(Object.entries(collectionOf).map(([key, name]) => {
  const items = shared[key];
  // a logo is a bare picture in the content: give it a name for the admin list
  return [name, name === "logo"
    ? { plural: "logos", asMedia: "image", fields: { name: { k: "string" }, image: { k: "media" }, imageAlt: { k: "string", hidden: true } } }
    : { plural: key, fields: fieldsOf(items, name) }];
}));

// page change lines are keyed by address, which Strapi cannot use as field names
const { pageChange, ...words } = site;
const siteFields = fieldsOf([words], "site");
components["site.page-change"] = { fields: { path: { k: "string" }, lines: { k: "lines" } } };
siteFields.pageChange = { k: "list", uid: "site.page-change" };

const pageFields = {
  slug: { k: "string" }, seoTitle: { k: "string", optional: true }, noindex: { k: "boolean" },
  blocks: { k: "zone", uids: types.filter((t) => !nested.includes(t)) },
  projectSections: { k: "zone", uids: nested },
};

// ---- write Strapi schemas ----
const label = (s) => s.split(/[.-]/).filter((w) => !["blocks", "parts", "site"].includes(w)).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ") || s;
function attributes(fields) {
  const out = {};
  for (const [name, f] of Object.entries(fields)) {
    if (["string", "text", "integer", "float", "boolean"].includes(f.k)) { if (!f.hidden) out[name] = { type: f.k === "float" ? "decimal" : f.k }; else out[name] = { type: "string" }; }
    else if (f.k === "lines" || f.k === "title") out[name] = { type: "text" };
    else if (f.k === "media") {
      out[name] = { type: "media", multiple: false, allowedTypes: [name === "video" ? "videos" : "images"] };
      out[`${name}Alt`] = { type: "string" };
    }
    else if (f.k === "one" || f.k === "list") out[name] = { type: "component", component: f.uid, repeatable: f.k === "list" };
    else if (f.k === "relation") out[name] = { type: "relation", relation: "oneToMany", target: `api::${f.to}.${f.to}` };
    else if (f.k === "zone") out[name] = { type: "dynamiczone", components: f.uids };
  }
  return out;
}

rmSync(`${cms}/src/components`, { recursive: true, force: true });
for (const [uid, c] of Object.entries(components)) {
  const [category, name] = uid.split(".");
  save(`${cms}/src/components/${category}/${name}.json`, {
    collectionName: `components_${category}_${name.replace(/-/g, "_")}`,
    info: { displayName: label(uid) }, options: {}, attributes: attributes(c.fields),
  });
}

function contentType(name, plural, kind, fields, draftAndPublish, extra = {}) {
  const dir = `${cms}/src/api/${name}`;
  save(`${dir}/content-types/${name}/schema.json`, {
    kind, collectionName: plural.replace(/-/g, "_"),
    info: { singularName: name, pluralName: plural, displayName: name === "site" ? "Site settings" : label(name) },
    options: { draftAndPublish }, attributes: { ...attributes(fields), ...extra },
  });
  for (const [folder, factory] of [["controllers", "createCoreController"], ["routes", "createCoreRouter"], ["services", "createCoreService"]])
    save(`${dir}/${folder}/${name}.ts`, `import { factories } from '@strapi/strapi';\n\nexport default factories.${factory}('api::${name}.${name}');\n`);
}
contentType("page", "pages", "collectionType", pageFields, true, { slug: { type: "string", required: true, unique: true } });
// the single type's plural name only has to differ from its singular name
contentType("site", "sites", "singleType", siteFields, false);
for (const [name, c] of Object.entries(collections)) contentType(name, c.plural, "collectionType", c.fields, false);

save(`${web}/lib/strapi/model.json`, { components, collections, page: pageFields, site: siteFields });
console.log(`${Object.keys(components).length} components, ${Object.keys(collections).length + 2} content types`);

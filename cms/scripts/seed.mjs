// Fills an empty Strapi with the website's starting content and gives the website a read-only key.
// `npm run seed`. Stops if content already exists, so it cannot overwrite your edits.
import { createRequire } from "node:module";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { createStrapi, compileStrapi } = require("@strapi/strapi");
const cms = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const web = resolve(cms, "../media-mastery-blocks");
const read = (f) => JSON.parse(readFileSync(`${web}/content/${f}`, "utf8"));
const model = JSON.parse(readFileSync(`${web}/lib/strapi/model.json`, "utf8"));

const app = await createStrapi(await compileStrapi({ appDir: cms })).load();
try {
  if (await app.documents("api::page.page").count({})) throw new Error("Content already exists. Nothing was changed.");

  // keep every picture exactly as supplied: the website does its own resizing
  await app.store({ type: "plugin", name: "upload", key: "settings" })
    .set({ value: { sizeOptimization: false, responsiveDimensions: false, autoOrientation: false } });

  const files = new Map();
  async function upload(url) {
    if (files.has(url)) return files.get(url);
    const filepath = `${web}/public${url}`, name = basename(url);
    const mimetype = { webp: "image/webp", svg: "image/svg+xml", mp4: "video/mp4", png: "image/png", jpg: "image/jpeg" }[name.split(".").pop()];
    const [file] = await app.plugin("upload").service("upload").upload({
      data: { fileInfo: { name } },
      files: { filepath, originalFilename: name, mimetype, size: statSync(filepath).size },
    });
    files.set(url, file.id);
    return file.id;
  }

  const shared = read("shared.json");
  const ids = {};
  const keys = { service: "services", figure: "figures", logo: "logos", work: "works" };

  async function convert(fields, source) {
    const out = {};
    for (const [name, f] of Object.entries(fields)) {
      const v = source[name];
      if (f.k === "zone" || v === undefined || v === null) continue;
      if (f.k === "lines") out[name] = v.join("\n");
      else if (f.k === "title") out[name] = v.map((line) => line.map((p) => typeof p === "string" ? p : p.soft ? `~${p.t}~` : `*${p.t}*`).join("")).join("\n");
      else if (f.k === "media") { out[name] = await upload(v.url); out[`${name}Alt`] = v.alternativeText ?? ""; }
      else if (f.k === "one") out[name] = await convert(model.components[f.uid].fields, v);
      else if (f.k === "list") { out[name] = []; for (const item of v) out[name].push(await convert(model.components[f.uid].fields, item)); }
      else if (f.k === "relation" && f.names) out[name] = v.map((n) => ids[f.to][shared[keys[f.to]].findIndex((x) => x.name === n)]);
      else if (f.k === "relation") {
        // a shared collection means all of it; a block that lists its own picks them by title
        const all = shared[keys[f.to]];
        out[name] = f.to === "work" && v.length < all.length ? v.map((item) => ids[f.to][all.findIndex((w) => w.title === item.title && w.image.url === item.image.url)]) : ids[f.to];
      }
      else out[name] = v;
    }
    return out;
  }

  for (const [type, c] of Object.entries(model.collections)) {
    ids[type] = [];
    for (const item of shared[keys[type]]) {
      const data = c.asMedia
        ? { name: item.alternativeText || item.name, image: await upload(item.url), imageAlt: item.alternativeText ?? "" }
        : await convert(c.fields, item);
      ids[type].push((await app.documents(`api::${type}.${type}`).create({ data })).documentId);
    }
    console.log(`${type}: ${ids[type].length}`);
  }

  const block = async (b) => ({ __component: b.__component, ...(await convert(model.components[b.__component].fields, b)) });
  for (const f of readdirSync(`${web}/content`).filter((f) => !["shared.json", "site.json"].includes(f))) {
    const page = read(f), blocks = [], projectSections = [];
    for (const b of page.blocks) {
      blocks.push(await block(b));
      for (const inner of b.blocks ?? []) projectSections.push(await block(inner));
    }
    await app.documents("api::page.page").create({
      data: { slug: page.slug, seoTitle: page.seo.title ?? null, noindex: !!page.seo.noindex, blocks, projectSections },
      status: "published",
    });
    console.log(`page: ${page.slug}`);
  }

  const site = read("site.json");
  await app.documents("api::site.site").create({
    data: await convert(model.site, { ...site, pageChange: Object.entries(site.pageChange).map(([path, lines]) => ({ path, lines })) }),
  });
  console.log(`site settings, ${files.size} files`);

  // the website reads with its own key, which cannot change anything
  const envFile = `${web}/.env.local`;
  if (!(existsSync(envFile) && readFileSync(envFile, "utf8").includes("STRAPI_TOKEN="))) {
    const tokens = app.service("admin::api-token");
    const { accessKey } = await tokens.create({ name: "website-read", description: "The website reads content with this", type: "read-only", lifespan: null });
    (existsSync(envFile) ? appendFileSync : writeFileSync)(envFile, `STRAPI_URL=http://127.0.0.1:1337\nSTRAPI_TOKEN=${accessKey}\n`, { mode: 0o600 });
    console.log("read-only key saved to the website's .env.local");
  }
} finally {
  await app.destroy();
}

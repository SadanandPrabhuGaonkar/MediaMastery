// Turns Strapi's replies into the shapes the blocks already take. model.json lists every field and its kind.
import type { DynamicZoneProps } from "@/typings/common";
import type { StrapiMedia, StrapiPage } from "@/typings/strapi";
import model from "./model.json";

interface Field { k: string; uid?: string; to?: string; uids?: string[]; names?: boolean; optional?: boolean; hidden?: boolean }
type Fields = Record<string, Field>;
type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const components = model.components as unknown as Record<string, { fields: Fields }>;
const collections = model.collections as unknown as Record<string, { fields: Fields; asMedia?: string }>;

/** The `populate` Strapi needs to send everything these fields point at. */
export function populate(fields: Fields): Raw | true {
  const out: Raw = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.k === "media") out[name] = true;
    else if (f.k === "one" || f.k === "list") out[name] = wrap(components[f.uid!].fields);
    else if (f.k === "relation") out[name] = wrap(collections[f.to!].fields);
    else if (f.k === "zone") out[name] = { on: Object.fromEntries(f.uids!.map((uid) => [uid, wrap(components[uid].fields)])) };
  }
  return Object.keys(out).length ? out : true;
}
const wrap = (fields: Fields) => { const p = populate(fields); return p === true ? true : { populate: p }; };

const media = (m: Raw, alt: unknown): StrapiMedia => ({
  id: m.id, documentId: m.documentId, url: m.url, alternativeText: (alt as string) ?? "",
  width: m.width ?? 0, height: m.height ?? 0, mime: m.mime, name: m.name,
});

// "Partnering with *global leaders*": one line per row, *accented*, ~soft accent~
const title = (text: string) => text.split("\n").map((row) => row.split(/(\*[^*]+\*|~[^~]+~)/).filter(Boolean).map((part) =>
  /^\*.+\*$/.test(part) ? { t: part.slice(1, -1) } : /^~.+~$/.test(part) ? { t: part.slice(1, -1), soft: true } : part));

export function convert(fields: Fields, raw: Raw): Raw {
  const out: Raw = {};
  for (const [name, f] of Object.entries(fields)) {
    const v = raw[name];
    const empty = v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);
    if (f.hidden || f.k === "zone" || (f.optional && empty)) continue;
    if (f.k === "string" || f.k === "text") out[name] = v ?? "";
    else if (f.k === "integer" || f.k === "float") out[name] = Number(v ?? 0);
    else if (f.k === "boolean") out[name] = !!v;
    else if (f.k === "lines") out[name] = v ? String(v).split("\n") : [];
    else if (f.k === "title") out[name] = v ? title(String(v)) : [];
    else if (f.k === "media") out[name] = v ? media(v, raw[`${name}Alt`]) : null;
    else if (f.k === "one") out[name] = v ? convert(components[f.uid!].fields, v) : convert(components[f.uid!].fields, {});
    else if (f.k === "list") out[name] = ((v ?? []) as Raw[]).map((item) => convert(components[f.uid!].fields, item));
    else if (f.k === "relation") {
      const c = collections[f.to!];
      if (f.names) out[name] = ((v ?? []) as Raw[]).map((item) => item.name); // only the names are shown
      else out[name] = ((v ?? []) as Raw[]).flatMap((item) => !c.asMedia ? [convert(c.fields, item)]
        : item[c.asMedia] ? [{ ...media(item[c.asMedia], item[`${c.asMedia}Alt`]), id: item.id }] : []);
    }
  }
  return out;
}

const block = (raw: Raw) => ({ ...convert(components[raw.__component].fields, raw), __component: raw.__component, id: raw.id }) as DynamicZoneProps;

export function toPage(raw: Raw): StrapiPage {
  const sections = ((raw.projectSections ?? []) as Raw[]).map(block);
  return {
    id: raw.id, documentId: raw.documentId, slug: raw.slug,
    seo: { ...(raw.seoTitle ? { title: raw.seoTitle } : {}), ...(raw.noindex ? { noindex: true } : {}) },
    blocks: ((raw.blocks ?? []) as Raw[]).map(block).map((b) => (b.__component === "blocks.project-body" ? { ...b, blocks: sections } : b)),
  };
}

export function toSite(raw: Raw) {
  const { pageChange, ...words } = convert(model.site as unknown as Fields, raw);
  return { ...words, pageChange: Object.fromEntries((pageChange as { path: string; lines: string[] }[]).map((p) => [p.path, p.lines])) };
}

export const pagePopulate = populate(model.page as unknown as Fields);
export const sitePopulate = populate(model.site as unknown as Fields);

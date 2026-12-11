// The only place pages get content from. With STRAPI_URL set it asks Strapi; without it, the files in content/.
import contact from "@/content/contact.json";
import home from "@/content/home.json";
import notFound from "@/content/not-found.json";
import privacy from "@/content/privacy.json";
import services from "@/content/services.json";
import shared from "@/content/shared.json";
import terms from "@/content/terms.json";
import thankYou from "@/content/thank-you.json";
import project from "@/content/transforming-goa.json";
import why from "@/content/why.json";
import work from "@/content/work.json";
import localWords from "@/content/site.json";
import { pagePopulate, sitePopulate, toPage, toSite } from "@/lib/strapi/map";
import type { Site } from "@/lib/site";
import type { StrapiPage } from "@/typings/strapi";

const pages = { contact, home, "not-found": notFound, privacy, services, terms, "thank-you": thankYou, "transforming-goa": project, why, work };
export type Slug = keyof typeof pages;

// `{ "$ref": "services" }` stands for a shared collection (a relation in Strapi).
function resolve(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(resolve);
  if (!value || typeof value !== "object") return value;
  if ("$ref" in value) return shared[value.$ref as keyof typeof shared];
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v)]));
}

export const localPage = (slug: Slug) => resolve(pages[slug]) as StrapiPage;

// { a: { b: true } } -> a[b]=true
const query = (value: unknown, key = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => query(v, key ? `${key}[${k}]` : k))
    : [`${key}=${encodeURIComponent(String(value))}`];

async function strapi(path: string, params: object) {
  const res = await fetch(`${process.env.STRAPI_URL}/api/${path}?${query(params).join("&")}`, {
    headers: { Authorization: `Bearer ${process.env.STRAPI_TOKEN}` },
    // edits show on the next refresh while working; a built site picks them up within a minute
    ...(process.env.NODE_ENV === "development" ? { cache: "no-store" as const } : { next: { revalidate: 60 } }),
  });
  // fail loudly: showing old file content instead would look like an edit had been lost
  if (!res.ok) throw new Error(`Strapi answered ${res.status} for ${path}`);
  return (await res.json()).data;
}

export async function getPage(slug: Slug): Promise<StrapiPage> {
  if (!process.env.STRAPI_URL) return localPage(slug);
  const [found] = await strapi("pages", { filters: { slug: { $eq: slug } }, populate: pagePopulate });
  if (found) return toPage(found);
  if (slug === "not-found") return localPage(slug);
  const { notFound: missing } = await import("next/navigation");
  return missing(); // unpublished in Strapi
}

export async function getSite(): Promise<Site> {
  if (!process.env.STRAPI_URL) return localWords;
  return toSite(await strapi("site", { populate: sitePopulate })) as unknown as Site;
}

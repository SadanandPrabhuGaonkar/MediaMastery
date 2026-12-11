import type { Metadata } from "next";
import type { StrapiSeo } from "@/typings/strapi";

export const metadataFor = ({ title, noindex }: StrapiSeo): Metadata => ({
  ...(title ? { title } : {}),
  ...(noindex ? { robots: { index: false } } : {}),
});

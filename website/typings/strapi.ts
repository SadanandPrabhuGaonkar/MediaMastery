export interface RouteProps {
  params?: Record<string, string>;
  searchParams?: Record<string, string>;
}

export interface StrapiMedia {
  id: number;
  documentId: string;
  url: string;
  alternativeText: string | null;
  width: number;
  height: number;
  mime: string;
  name: string;
}

export interface StrapiSeo { title?: string; noindex?: boolean }

export interface StrapiPage {
  id: number;
  documentId: string;
  slug: string;
  seo: StrapiSeo;
  blocks: import("./common").DynamicZoneProps[];
}

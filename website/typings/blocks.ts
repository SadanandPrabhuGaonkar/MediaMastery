// All block interfaces. Append new ones at the end.
import type { DynamicZoneProps, LinkItem, TitleLines } from "./common";
import type { StrapiMedia } from "./strapi";

export interface PageBlock { page: string }

export interface Service { name: string; line: string; image: StrapiMedia; video?: StrapiMedia; includes?: string[] }
export interface Figure { label: string; value: number; from: number; paper: string; poster: string[] }
export interface WorkItem { title: string; text: string; sector: string; services: string[]; hideTags?: boolean; image: StrapiMedia; href: string }
export interface Asset { title: string; image: StrapiMedia; video?: StrapiMedia; href?: string }

export interface HeroBlockProps extends DynamicZoneProps {
  __component: "blocks.hero";
  image: StrapiMedia;
  video: StrapiMedia | null;
  titleLines: string[];
  accentFrom: number;
  lead: string;
  previousLabel: string;
  nextLabel: string;
  previousCaseLabel: string;
  nextCaseLabel: string;
  cardLabelSuffix: string;
  works: WorkItem[];
}
export interface FiguresBlockProps extends DynamicZoneProps { __component: "blocks.figures"; title: TitleLines; figures: Figure[] }
export interface ServicesBlockProps extends DynamicZoneProps { __component: "blocks.services"; anchor: string; title: TitleLines; services: Service[]; linkLabel?: string; linkHref?: string }
export interface FeaturedWorkBlockProps extends DynamicZoneProps { __component: "blocks.featured-work"; title: TitleLines; linkLabel: string; linkHref: string; works: WorkItem[] }
export interface PartnersBlockProps extends DynamicZoneProps { __component: "blocks.partners"; title: TitleLines; logos: StrapiMedia[] }
export interface CtaBlockProps extends DynamicZoneProps { __component: "blocks.cta"; lines: string[]; inputPlaceholder: string; inputLabel: string; noteEmpty: string; noteFilled: string; buttonLabel: string }
export interface PageHeadBlockProps extends DynamicZoneProps { __component: "blocks.page-head"; title: string; lead: string }
export interface WorkListBlockProps extends DynamicZoneProps { __component: "blocks.work-list"; works: WorkItem[]; allLabel: string; sectorLabel: string; emptyText: string; resetLabel: string; searchPlaceholder: string; searchLabel: string }
export interface WhyFramesBlockProps extends DynamicZoneProps { __component: "blocks.why-frames"; label: string; frames: { image: StrapiMedia; parallax: string; drift: number; order: number }[] }
export interface ManifestoBlockProps extends DynamicZoneProps { __component: "blocks.manifesto"; text: string }
export interface ProcessBlockProps extends DynamicZoneProps { __component: "blocks.process"; title: TitleLines; steps: { name: string; line: string; image: StrapiMedia }[] }
export interface TeamBlockProps extends DynamicZoneProps { __component: "blocks.team"; title: TitleLines; people: { name: string; role: string; image: StrapiMedia }[] }
export interface ContactFormBlockProps extends DynamicZoneProps {
  __component: "blocks.contact-form";
  services: Service[];
  legend: string;
  fields: Record<"name" | "brand" | "email" | "message", string>;
  errors: Record<"name" | "brand" | "email" | "phone" | "send", string>;
  requiredNote: string;
  submitLabel: string;
  preview: { opening: string; fallbackBrand: string; closing: string; emptyServices: string };
}
export interface ContactWaysBlockProps extends DynamicZoneProps { __component: "blocks.contact-ways"; label: string; icon: StrapiMedia; ways: { label: string; value: string; href: string; note?: string }[]; mapLat?: number; mapLng?: number }
export interface ProjectHeadBlockProps extends DynamicZoneProps { __component: "blocks.project-head"; breadcrumb: LinkItem[]; title: string; logo: StrapiMedia | null }
export interface ProjectHeroBlockProps extends DynamicZoneProps { __component: "blocks.project-hero"; image: StrapiMedia; parallax: string }
export interface ProjectBodyBlockProps extends DynamicZoneProps { __component: "blocks.project-body"; navLabel: string; name: string; sector: string; logo: StrapiMedia; ctaLabel: string; ctaHref: string; sections: { anchor: string; label: string }[]; blocks: DynamicZoneProps[] }
export interface ProjectOverviewBlockProps extends DynamicZoneProps { __component: "blocks.project-overview"; anchor: string; title: string; scope: string[] }
export interface ProjectGalleryBlockProps extends DynamicZoneProps { __component: "blocks.project-gallery"; anchor: string; title: string; lead: string; body: string; bodyLang: string; layout: "rail" | "grid"; shape: "tall" | "wide"; label: string; items: Asset[] }
export interface ProjectResultsBlockProps extends DynamicZoneProps { __component: "blocks.project-results"; anchor: string; title: string; lead: string; figures: Figure[] }
export interface CampaignBlockProps extends DynamicZoneProps { __component: "blocks.campaign"; tag: string; title: TitleLines; body: string; railLabel: string; items: Asset[] }
export interface SimilarWorkBlockProps extends DynamicZoneProps { __component: "blocks.similar-work"; title: TitleLines; logos: StrapiMedia[] }
export interface NextProjectBlockProps extends DynamicZoneProps { __component: "blocks.next-project"; eyebrow: string; title: string; href: string; image: StrapiMedia; parallax: string }
export type LegalPart = { text?: string; list?: string[] };
export interface LegalBlockProps extends DynamicZoneProps { __component: "blocks.legal"; title: string; homeLabel: string; sections: { heading: string; body: LegalPart[] }[]; note: string }
export interface ThankYouBlockProps extends DynamicZoneProps { __component: "blocks.thank-you"; title: TitleLines; lead: string; links: LinkItem[]; fallbackBrand: string; onWall: string; stamp: string }
export interface NotFoundBlockProps extends DynamicZoneProps { __component: "blocks.not-found"; title: TitleLines; lead: string; links: LinkItem[]; bareTitle: string; restoreLabel: string; pullLabel: string; icon: StrapiMedia; posters: { paper: string; lines: string[]; foot: string }[]; exits: LinkItem[] }
export interface ServiceMenuBlockProps extends DynamicZoneProps { __component: "blocks.service-menu"; title: TitleLines; services: Service[]; emptyText: string; sendLabel: string }
export interface PosterPullBlockProps extends DynamicZoneProps { __component: "blocks.poster-pull"; title: NotFoundBlockProps["title"]; lead: string; revealTitle: string; restoreLabel: string; pullLabel: string; posters: NotFoundBlockProps["posters"]; links: NotFoundBlockProps["links"] }
export interface ShowreelBlockProps extends DynamicZoneProps { __component: "blocks.showreel"; image: StrapiMedia; video?: StrapiMedia }
export interface TestimonialsBlockProps extends DynamicZoneProps { __component: "blocks.testimonials"; title: TeamBlockProps["title"]; quotes: { quote: string; name: string; brand: string }[] }

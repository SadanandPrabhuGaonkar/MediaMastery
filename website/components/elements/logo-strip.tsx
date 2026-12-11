import MediaImage from "@/components/ui/media-image";
import type { StrapiMedia } from "@/typings/strapi";

export default function LogoStrip({ logos, reverse = false }: { logos: StrapiMedia[]; reverse?: boolean }) {
  return (
    <div className={`marquee${reverse ? " is-reverse" : ""}`}>
      <div>
        {[0, 1].map((k) => logos.map((l) => <span key={k + l.url} aria-hidden={k === 1}><MediaImage media={l} alt="" sizes="9rem" unoptimized loading="lazy" /></span>))}
      </div>
    </div>
  );
}

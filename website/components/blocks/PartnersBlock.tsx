import MediaImage from "@/components/ui/media-image";
import Title from "@/components/ui/title";
import type { PartnersBlockProps } from "@/typings/blocks";

// Heading on one side, three columns of logos drifting past it in opposite directions.
export default function PartnersBlock({ block }: { block: PartnersBlockProps }) {
  return (
    <section className="partners">
      <Title className="display" lines={block.title} />
      <div className="columns" data-in="">
        {[0, 1, 2].map((c) => (
          <div key={c} className="column">
            <div>
              {[0, 1].map((k) => block.logos.filter((_, i) => i % 3 === c).map((l) => (
                <span key={k + l.url} aria-hidden={k === 1}><MediaImage media={l} alt="" sizes="12rem" unoptimized loading="lazy" /></span>
              )))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

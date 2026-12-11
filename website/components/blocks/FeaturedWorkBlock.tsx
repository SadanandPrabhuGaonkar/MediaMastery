import WorkCard from "@/components/elements/work-card";
import { TLink } from "@/components/Shell";
import Arrow from "@/components/ui/arrow";
import Title from "@/components/ui/title";
import type { FeaturedWorkBlockProps } from "@/typings/blocks";

export default function FeaturedWorkBlock({ block }: { block: FeaturedWorkBlockProps }) {
  return (
    <section className="featured">
      <div className="featured-head">
        <Title className="display" lines={block.title} />
        <TLink href={block.linkHref} className="link-line">{block.linkLabel}<Arrow /></TLink>
      </div>
      {/* two columns, the right one set lower; on phones they dissolve into one swipe row */}
      <div className="card-grid stagger">
        {[0, 1].map((col) => (
          <div key={col}>
            {block.works.map((w, i) => (i % 2 === col ? <WorkCard key={w.title} work={w} index={i} parallax /> : null))}
          </div>
        ))}
      </div>
    </section>
  );
}

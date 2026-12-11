import { Grid, Rail } from "@/components/Gallery";
import Title from "@/components/ui/title";
import type { ProjectGalleryBlockProps } from "@/typings/blocks";

export default function ProjectGalleryBlock({ block }: { block: ProjectGalleryBlockProps }) {
  return (
    <section className="block" id={block.anchor}>
      <div className="block-head">
        <Title lines={[[block.title]]} />
        <div data-in=""><p className="block-lead">{block.lead}</p><p lang={block.bodyLang}>{block.body}</p></div>
      </div>
      {block.layout === "grid"
        ? <Grid label={block.label} items={block.items} />
        : <Rail label={block.label} shape={block.shape} items={block.items} />}
    </section>
  );
}

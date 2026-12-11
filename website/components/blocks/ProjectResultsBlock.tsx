import FigureWall from "@/components/elements/figure-wall";
import Title from "@/components/ui/title";
import type { ProjectResultsBlockProps } from "@/typings/blocks";

export default function ProjectResultsBlock({ block }: { block: ProjectResultsBlockProps }) {
  return (
    <section className="block" id={block.anchor}>
      <div className="block-head">
        <Title lines={[[block.title]]} />
        <div data-in=""><p className="block-lead">{block.lead}</p></div>
      </div>
      <FigureWall figures={block.figures} />
    </section>
  );
}

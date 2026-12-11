import FigureWall from "@/components/elements/figure-wall";
import Title from "@/components/ui/title";
import type { FiguresBlockProps } from "@/typings/blocks";

export default function FiguresBlock({ block }: { block: FiguresBlockProps }) {
  return (
    <section className="figures">
      <Title className="display" lines={block.title} />
      <FigureWall figures={block.figures} />
    </section>
  );
}

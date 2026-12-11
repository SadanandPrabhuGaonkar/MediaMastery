import Title from "@/components/ui/title";
import type { PageHeadBlockProps } from "@/typings/blocks";

export default function PageHeadBlock({ block }: { block: PageHeadBlockProps }) {
  return (
    <div className="page-head">
      <Title as="h1" className="h1" lines={[[block.title]]} />
      <p className="page-lead" data-in="">{block.lead}</p>
    </div>
  );
}

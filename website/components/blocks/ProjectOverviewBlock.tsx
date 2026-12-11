import Title from "@/components/ui/title";
import type { ProjectOverviewBlockProps } from "@/typings/blocks";

export default function ProjectOverviewBlock({ block }: { block: ProjectOverviewBlockProps }) {
  return (
    <section className="block overview" id={block.anchor}>
      <Title lines={[[block.title]]} />
      <ul data-in="">{block.scope.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  );
}

import LogoStrip from "@/components/elements/logo-strip";
import Title from "@/components/ui/title";
import type { SimilarWorkBlockProps } from "@/typings/blocks";

export default function SimilarWorkBlock({ block }: { block: SimilarWorkBlockProps }) {
  return (
    <section className="similar">
      <Title lines={block.title} />
      <LogoStrip logos={block.logos} reverse />
    </section>
  );
}

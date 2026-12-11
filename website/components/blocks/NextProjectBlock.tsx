import { TLink } from "@/components/Shell";
import MediaImage from "@/components/ui/media-image";
import type { NextProjectBlockProps } from "@/typings/blocks";

export default function NextProjectBlock({ block }: { block: NextProjectBlockProps }) {
  return (
    <TLink href={block.href} className="next">
      <MediaImage media={block.image} alt="" sizes="(max-width: 767px) 210vw, 100vw" data-parallax={block.parallax} />
      <span>{block.eyebrow}</span>
      <strong>{block.title}</strong>
    </TLink>
  );
}

import MediaImage from "@/components/ui/media-image";
import type { ProjectHeroBlockProps } from "@/typings/blocks";

export default function ProjectHeroBlock({ block }: { block: ProjectHeroBlockProps }) {
  return <div className="project-hero" data-grow=""><MediaImage media={block.image} sizes="(max-width: 767px) 175vw, 100vw" data-parallax={block.parallax} /></div>;
}

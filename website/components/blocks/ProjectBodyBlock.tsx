import SideNav from "@/components/elements/side-nav";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";
import type { ProjectBodyBlockProps } from "@/typings/blocks";

export default function ProjectBodyBlock({ block, page }: { block: ProjectBodyBlockProps; page: string }) {
  return (
    <div className="project-body">
      <SideNav label={block.navLabel} name={block.name} parts={block.sections} cta={{ label: block.ctaLabel, href: block.ctaHref }} />
      <div>
        <FullBlockRendererPages blocks={block.blocks} page={page} />
      </div>
    </div>
  );
}

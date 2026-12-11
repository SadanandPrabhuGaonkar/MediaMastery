import { Fragment } from "react";
import { TLink } from "@/components/Shell";
import MediaImage from "@/components/ui/media-image";
import Title from "@/components/ui/title";
import type { ProjectHeadBlockProps } from "@/typings/blocks";

export default function ProjectHeadBlock({ block }: { block: ProjectHeadBlockProps }) {
  return (
    <div className="project-head">
      <div>
        <p className="crumb" data-in="">
          {block.breadcrumb.map((c) => <Fragment key={c.href}><TLink href={c.href}>{c.label}</TLink><span>/</span></Fragment>)}
          <b>{block.title}</b>
        </p>
        <Title as="h1" className="h1" lines={[[block.title]]} />
      </div>
      {block.logo && <MediaImage media={block.logo} sizes="7rem" />}
    </div>
  );
}

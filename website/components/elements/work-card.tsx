import { TLink } from "@/components/Shell";
import MediaImage from "@/components/ui/media-image";
import type { WorkItem } from "@/typings/blocks";

// pictures are cropped to the frame, so ask for more than the frame's own width
const SIZES = "(min-width: 1025px) 50vw, (min-width: 768px) 65vw, 175vw";

export default function WorkCard({ work, index = 0, parallax = false }: { work: WorkItem; index?: number; parallax?: boolean }) {
  const picture = <MediaImage media={work.image} sizes={SIZES} loading="lazy" />;
  return (
    <TLink href={work.href} className="card" data-in="" style={{ ["--i" as string]: index % 2, ["--n" as string]: index }}>
      <span className="card-media">
        {parallax ? <span className="shift" data-parallax="5">{picture}</span> : picture}
      </span>
      <span className="card-foot">
        <span>
          <strong>{work.title}</strong>
          <span>{work.text}</span>
        </span>
        <i className="round" aria-hidden="true"><img src="/img/arrow-up-right.svg" alt="" /><img src="/img/arrow-up-right.svg" alt="" /></i>
      </span>
    </TLink>
  );
}

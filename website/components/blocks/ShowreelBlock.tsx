"use client";

import { useEffect, useRef } from "react";
import MediaImage from "@/components/ui/media-image";
import type { ShowreelBlockProps } from "@/typings/blocks";

/** One picture or silent film filling the screen. The film plays only while it is on screen. */
export default function ShowreelBlock({ block }: { block: ShowreelBlockProps }) {
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = film.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the poster stays
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
    seen.observe(v);
    return () => seen.disconnect();
  }, []);
  return (
    <section className="showreel">
      {block.video
        ? <video ref={film} src={block.video.url} poster={block.image?.url} muted loop playsInline preload="none" aria-label={block.video.alternativeText || undefined} />
        : block.image && <MediaImage media={block.image} fill sizes="100vw" loading="lazy" />}
    </section>
  );
}

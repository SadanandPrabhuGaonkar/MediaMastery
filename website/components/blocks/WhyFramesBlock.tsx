"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MediaImage from "@/components/ui/media-image";
import type { WhyFramesBlockProps } from "@/typings/blocks";

/** Frames of the work: they wipe up into place on arrival, then part company as the page scrolls. */
export default function WhyFramesBlock({ block }: { block: WhyFramesBlockProps }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(ref);
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("figure", ref.current).forEach((el, i) => {
        gsap.fromTo(el, { y: 0 }, { y: block.frames[i].drift, ease: "none", scrollTrigger: { start: 0, end: () => innerHeight * 1.1, scrub: 0.7, invalidateOnRefresh: true } });
      });
    });
    return () => mm.revert();
  }, [block.frames]);
  return (
    <section className="why-open" aria-label={block.label} ref={ref}>
      {block.frames.map((f) => (
        <figure key={f.image.url} data-in="" style={{ ["--i" as string]: f.order }}>
          <div><MediaImage media={f.image} sizes="(min-width: 1025px) 70vw, (min-width: 768px) 100vw, 160vw" data-parallax={f.parallax} /></div>
        </figure>
      ))}
    </section>
  );
}

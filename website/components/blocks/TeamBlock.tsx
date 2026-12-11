"use client";

import { useEffect, useRef, useState } from "react";
import { Chevron } from "@/components/Lightbox";
import { useSite } from "@/components/SiteProvider";
import MediaImage from "@/components/ui/media-image";
import Title from "@/components/ui/title";
import type { TeamBlockProps } from "@/typings/blocks";

/** Portraits set high and low in turn; they come into colour when you meet them. More than four become a row to slide. */
export default function TeamBlock({ block }: { block: TeamBlockProps }) {
  const site = useSite();
  const row = useRef<HTMLUListElement>(null);
  const slides = block.people.length > 4;
  const [ends, setEnds] = useState({ start: true, end: false });
  useEffect(() => {
    const el = row.current!;
    if (!slides) return;
    const read = () => setEnds({ start: el.scrollLeft < 4, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 4 });
    read();
    el.addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => { el.removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, [slides]);
  const page = (d: number) => row.current!.scrollBy({ left: d * row.current!.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="crew px-(--gutter) pt-[5.5rem] pb-12 phone:py-12">
      <div className="crew-head">
        <Title className="display" lines={block.title} />
      </div>
      <ul ref={row} data-lenis-prevent-horizontal={slides ? "" : undefined}
        className={`mt-12 list-none gap-x-5 pb-16 phone:mt-7 phone:gap-x-3 phone:pb-6 ${slides
          ? "relative flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] *:w-[calc((100%-3.75rem)/4)] *:flex-none *:snap-start tab:*:w-[42%] phone:*:w-[68%]"
          : "grid grid-cols-4 gap-y-12 tab:grid-cols-2 phone:gap-y-9"}`}>
        {block.people.map((p, i) => (
          <li key={p.image.url} className="group" data-in="" style={{ ["--i" as string]: i % 4 }}>
            <figure className="group-even:[translate:0_4rem] phone:group-even:[translate:0_1.5rem]">
              <div className="relative aspect-3/4 overflow-hidden rounded-[12px] bg-(--surface)">
                <MediaImage media={p.image} fill sizes="(min-width: 1025px) 25vw, 50vw" loading="lazy" />
              </div>
              <figcaption className="mt-5 flex flex-col gap-1 phone:mt-3.5">
                <strong>{p.name}</strong>
                <span className="text-[.875rem] text-(--muted) phone:text-[.8125rem]">{p.role}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {slides && (
        <div className="flex gap-3">
          <button type="button" className="lb-round" onClick={() => page(-1)} disabled={ends.start} aria-label={`${site.gallery.previous} ${block.title.flat().map((x) => (typeof x === "string" ? x : x.t)).join(" ")}`}><Chevron back /></button>
          <button type="button" className="lb-round" onClick={() => page(1)} disabled={ends.end} aria-label={`${site.gallery.more} ${block.title.flat().map((x) => (typeof x === "string" ? x : x.t)).join(" ")}`}><Chevron /></button>
        </div>
      )}
    </section>
  );
}

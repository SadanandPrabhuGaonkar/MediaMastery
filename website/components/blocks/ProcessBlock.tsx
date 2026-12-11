"use client";

import { useEffect, useRef, useState } from "react";
import MediaImage from "@/components/ui/media-image";
import Title from "@/components/ui/title";
import type { ProcessBlockProps } from "@/typings/blocks";

/** How a project runs: the picture holds still while the steps pass it. */
export default function ProcessBlock({ block }: { block: ProcessBlockProps }) {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const read = () => {
      const el = list.current!, r = el.getBoundingClientRect();
      const items = [...el.children] as HTMLElement[];
      // beside a pinned picture nothing moves until it pins; the line is full as it lets go
      const view = el.previousElementSibling!.firstElementChild as HTMLElement;
      const pinned = view.offsetHeight > 0;
      const done = pinned
        ? (parseFloat(getComputedStyle(view).top) - r.top) / Math.max(1, r.height - view.offsetHeight)
        : (innerHeight * 0.55 - r.top) / r.height;
      const progress = Math.min(1, Math.max(0, done));
      const reach = pinned ? progress * r.height : innerHeight * 0.55 - r.top;
      let i = 0;
      items.forEach((li, k) => { if (li.offsetTop < reach) i = k; });
      setOn(i);
      el.style.setProperty("--read", String(progress));
      // on phones the steps stack as cards: each one sinks back as the next slides over it
      items.forEach((li, k) => {
        const next = items[k + 1];
        const cover = next ? Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - li.getBoundingClientRect().top) / li.offsetHeight)) : 0;
        li.style.setProperty("--under", cover.toFixed(3));
      });
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, []);
  return (
    <section className="process">
      <Title className="display" lines={block.title} />
      <div className="process-body">
        <div className="process-view" aria-hidden="true">
          <div>
            {block.steps.map((s, i) => <MediaImage key={s.name} media={s.image} alt="" fill sizes="(min-width: 1025px) 70vw, 110vw" loading="lazy" className={i === on ? "is-on" : i < on ? "is-past" : ""} />)}
          </div>
        </div>
        <ol ref={list}>
          {block.steps.map((s, i) => (
            <li key={s.name} className={i === on ? "is-on" : ""} style={{ ["--n" as string]: i }}>
              <h3>{s.name}</h3>
              <p>{s.line}</p>
              <MediaImage media={s.image} alt="" sizes="(max-width: 767px) 160vw, 1px" loading="lazy" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

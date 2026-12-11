"use client";

import { useEffect, useRef, useState } from "react";
import EmojiCursor from "@/components/EmojiCursor";
import { Chevron } from "@/components/Lightbox";
import { useSite } from "@/components/SiteProvider";
import Title from "@/components/ui/title";
import type { TestimonialsBlockProps } from "@/typings/blocks";

/**
 * One client at a time, set large. Their names run underneath; the line over the current one fills,
 * then the next takes over. No portraits. Holds while pointed at or focused.
 */
export default function TestimonialsBlock({ block }: { block: TestimonialsBlockProps }) {
  const site = useSite();
  const [on, setOn] = useState(0);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const swipe = useRef(0);
  const { quotes } = block;
  const go = (i: number) => setOn((i + quotes.length) % quotes.length);

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const row = names.current!, tab = row.children[on] as HTMLElement | undefined;
    if (tab && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - row.offsetLeft, behavior: "smooth" });
  }, [on]);

  const label = block.title.flat().map((x) => (typeof x === "string" ? x : x.t)).join(" ");
  return (
    <section className={`testimonials${seen ? " is-seen" : ""}`} ref={box} aria-label={label}>
      <EmojiCursor base="🥰" />
      <div className="said-head">
        <Title className="display" lines={block.title} />
        {quotes.length > 1 && (
          <div>
            <button type="button" className="lb-round" data-emoji="👈" onClick={() => go(on - 1)} aria-label={`${site.gallery.previous} ${label}`}><Chevron back /></button>
            <button type="button" className="lb-round" data-emoji="👉" onClick={() => go(on + 1)} aria-label={`${site.gallery.more} ${label}`}><Chevron /></button>
          </div>
        )}
      </div>
      <div className="said-stage" data-emoji="💬" onPointerDown={(e) => { swipe.current = e.clientX; }}
        onPointerUp={(e) => { const d = e.clientX - swipe.current; if (Math.abs(d) > 50) go(on + (d < 0 ? 1 : -1)); }}>
        <i className="said-mark" aria-hidden="true">“</i>
        {quotes.map((q, i) => (
          <blockquote key={i} className={i === on ? "is-on" : i === (on - 1 + quotes.length) % quotes.length ? "is-past" : ""} aria-hidden={i !== on}>
            <p>{q.quote.split(" ").map((w, k) => <span key={k} style={{ ["--w" as string]: k }}>{w} </span>)}</p>
          </blockquote>
        ))}
      </div>
      <div className="said-names" ref={names}>
        {quotes.map((q, i) => (
          <button type="button" key={i} data-emoji="🤝" aria-current={i === on ? "true" : undefined} onClick={() => go(i)}>
            <i aria-hidden="true"><i onAnimationEnd={() => go(on + 1)} /></i>
            <strong>{q.name}</strong>
            <span>{q.brand}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

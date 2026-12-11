"use client";

import { useEffect, useRef, useState } from "react";
import { TLink } from "@/components/Shell";
import Arrow from "@/components/ui/arrow";
import MediaImage from "@/components/ui/media-image";
import Title from "@/components/ui/title";
import type { ServicesBlockProps } from "@/typings/blocks";

// Slim picture strips; they play through on a timer, and a click or tap opens one wide.
export default function ServicesBlock({ block }: { block: ServicesBlockProps }) {
  const [on, setOn] = useState(0);
  const [round, setRound] = useState(0); // a tap restarts the timer, even on the open strip
  const [seen, setSeen] = useState(false);
  const strips = useRef<HTMLDivElement>(null);
  // the timer only runs while the strips are on screen
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio >= 0.35), { threshold: [0, 0.35] });
    watch.observe(strips.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <section className="services" id={block.anchor}>
      <div className="featured-head">
        <Title className="display" lines={block.title} />
        {block.linkHref && <TLink href={block.linkHref} className="link-line">{block.linkLabel}<Arrow /></TLink>}
      </div>
      <div className="strips" ref={strips} data-playing={seen || undefined} data-in="">
        {block.services.map((s, i) => (
          <button key={s.name} type="button" className="strip" aria-expanded={on === i}
            onFocus={() => setOn(i)} onClick={() => { setOn(i); setRound((r) => r + 1); }}>
            {s.video
              ? <video src={s.video.url} poster={s.image.url} autoPlay muted loop playsInline />
              : <MediaImage media={s.image} alt="" fill sizes="(min-width: 1025px) 45vw, 100vw" loading="lazy" />}
            <span className="strip-name" aria-hidden={on === i}>{s.name}</span>
            <span className="strip-open" aria-hidden={on !== i}><b>{s.name}</b><span>{s.line}</span></span>
            {on === i && <i className="strip-time" key={round} aria-hidden="true" onAnimationEnd={(e) => { if (e.animationName === "strip-clock") setOn((i + 1) % block.services.length); }} />}
          </button>
        ))}
      </div>
    </section>
  );
}

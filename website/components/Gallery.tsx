"use client";

import { useEffect, useRef, useState } from "react";
import MediaImage from "@/components/ui/media-image";
import { fill } from "@/lib/site";
import { useSite } from "@/components/SiteProvider";
import type { Asset } from "@/typings/blocks";
import Lightbox, { Chevron } from "./Lightbox";
import { useViewCursor } from "./ViewCursor";

function useViewer(items: Asset[], label: string) {
  const [open, setOpen] = useState<{ at: number; from: DOMRect } | null>(null);
  return {
    show: (at: number, el: HTMLElement) => setOpen({ at, from: el.getBoundingClientRect() }),
    viewer: open && <Lightbox items={items} start={open.at} from={open.from} label={label} onClose={() => setOpen(null)} />,
  };
}

function Tile({ a, onOpen, more }: { a: Asset; onOpen: (el: HTMLElement) => void; more?: number }) {
  const site = useSite();
  if (a.href) {
    return (
      <a className="shot is-link" href={a.href} target="_blank" rel="noreferrer" draggable={false} aria-label={`${site.gallery.open} ${a.title}`}>
        <MediaImage media={a.image} alt="" sizes="(min-width: 1025px) 70vw, 100vw" loading="lazy" draggable={false} />
        <span className="visit" aria-hidden="true">
          <b><span>Visit website</span></b>
          <i><img src="/img/arrow-up-right.svg" alt="" /><img src="/img/arrow-up-right.svg" alt="" /></i>
        </span>
      </a>
    );
  }
  return (
    <button type="button" className={`shot${more ? " has-more" : ""}`} onClick={(e) => onOpen(e.currentTarget)}
      aria-label={more ? fill(site.gallery.andMore, { title: a.title, count: more }) : `${a.video ? site.gallery.play : site.gallery.open} ${a.title}`}>
      {a.video
        ? <video src={a.video.url} poster={a.image.url} muted loop playsInline preload="none" />
        : <MediaImage media={a.image} alt="" sizes="(min-width: 1025px) 70vw, 100vw" loading="lazy" draggable={false} />}
      {a.video && <i className="play" aria-hidden="true" />}
      {more ? <span className="more-count" aria-hidden="true">+{more}</span> : null}
    </button>
  );
}

/** Square grid. Past `limit` the last tile says how many more are waiting in the viewer; phones swipe through all. */
export function Grid({ items, label, limit = 6 }: { items: Asset[]; label: string; limit?: number }) {
  const { show, viewer } = useViewer(items, label);
  const rest = items.length - limit;
  const cursor = useViewCursor(false);
  return (
    <>
      <div className={`photos${cursor.active ? " has-cursor" : ""}`} data-in="" data-lenis-prevent-horizontal=""
        onPointerMove={(e) => cursor.move(e)} onPointerLeave={cursor.off}>
        {items.map((a, i) => <Tile key={i} a={a} onOpen={(el) => { cursor.off(); show(i, el); }} more={rest > 0 && i === limit - 1 ? rest : undefined} />)}
      </div>
      {cursor.node}
      {viewer}
    </>
  );
}

/**
 * A row that takes any number of pictures and videos: swipe, drag or use the arrows.
 * tall = reels, wide = films, stagger = the campaign wall.
 */
export function Rail({ items, label, shape }: { items: Asset[]; label: string; shape: "tall" | "wide" | "stagger" }) {
  const site = useSite();
  const { show, viewer } = useViewer(items, label);
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ fits: true, start: true, end: false });
  const drag = useRef<{ x: number; left: number; v: number; last: number; t: number } | null>(null);
  const dragged = useRef(false);
  const cursor = useViewCursor(!ends.fits);

  useEffect(() => {
    const el = box.current!;
    const read = () => {
      const max = el.scrollWidth - el.clientWidth;
      bar.current?.style.setProperty("--size", String(el.clientWidth / el.scrollWidth));
      bar.current?.style.setProperty("--pos", String(max > 0 ? el.scrollLeft / max : 0));
      const next = { fits: max < 4, start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 };
      setEnds((e) => (e.fits === next.fits && e.start === next.start && e.end === next.end ? e : next));
    };
    el.addEventListener("scroll", read, { passive: true });
    const size = new ResizeObserver(read);
    size.observe(el);
    // videos run silently while mostly on screen, so a long row costs nothing off screen
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.intersectionRatio > 0.6 && !still) v.play().catch(() => {}); else v.pause();
    }), { threshold: [0, 0.6] });
    el.querySelectorAll("video").forEach((v) => seen.observe(v));
    read();
    return () => { el.removeEventListener("scroll", read); size.disconnect(); seen.disconnect(); };
  }, [ends.fits]);

  // the resting position of each tile
  const stops = () => {
    const el = box.current!, tiles = [...el.children] as HTMLElement[], max = el.scrollWidth - el.clientWidth;
    return tiles.map((t) => Math.min(max, t.offsetLeft - tiles[0].offsetLeft));
  };
  const glide = (to: number) => box.current!.scrollTo({ left: to, behavior: "smooth" });
  const page = (d: number) => {
    const el = box.current!, all = stops(), aim = el.scrollLeft + d * el.clientWidth * 0.8;
    const ahead = all.filter((s) => (d > 0 ? s > el.scrollLeft + 4 : s < el.scrollLeft - 4));
    if (ahead.length) glide(ahead.reduce((best, s) => (Math.abs(s - aim) < Math.abs(best - aim) ? s : best)));
  };

  // mouse drag with a little throw; touch and trackpads scroll natively
  const down = (e: React.PointerEvent) => {
    dragged.current = false;
    if (e.pointerType !== "mouse" || e.button !== 0 || ends.fits) return;
    drag.current = { x: e.clientX, left: box.current!.scrollLeft, v: 0, last: e.clientX, t: e.timeStamp };
    const move = (m: PointerEvent) => {
      const d = drag.current!;
      if (!dragged.current && Math.abs(m.clientX - d.x) < 6) return;
      dragged.current = true;
      box.current!.dataset.drag = "";
      box.current!.scrollLeft = d.left - (m.clientX - d.x);
      cursor.move(m, true);
      d.v = (m.clientX - d.last) / Math.max(1, m.timeStamp - d.t);
      d.last = m.clientX; d.t = m.timeStamp;
    };
    const up = (u: PointerEvent) => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      const d = drag.current!;
      drag.current = null;
      if (!dragged.current) return;
      cursor.move({ clientX: u.clientX, clientY: u.clientY, pointerType: u.pointerType, target: document.elementFromPoint(u.clientX, u.clientY) });
      const aim = box.current!.scrollLeft - (u.timeStamp - d.t < 80 ? d.v * 220 : 0);
      glide(stops().reduce((best, s) => (Math.abs(s - aim) < Math.abs(best - aim) ? s : best)));
      setTimeout(() => { if (!drag.current) delete box.current?.dataset.drag; }, 600);
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };

  return (
    <div className={`rail rail-${shape}${ends.fits ? " fits" : ""}${cursor.active ? " has-cursor" : ""}`} data-in="">
      <div className="rail-box" ref={box} onPointerDown={down} data-lenis-prevent-horizontal=""
        onPointerMove={(e) => { if (!drag.current) cursor.move(e); }} onPointerLeave={() => { if (!drag.current) cursor.off(); }}>
        {items.map((a, i) => <Tile key={i} a={a} onOpen={(el) => { if (!dragged.current) { cursor.off(); show(i, el); } }} />)}
      </div>
      {!ends.fits && (
        <div className="rail-foot">
          <div className="rail-bar" ref={(el) => { bar.current = el; if (el && box.current) { el.style.setProperty("--size", String(box.current.clientWidth / box.current.scrollWidth)); } }} aria-hidden="true"><i /></div>
          <button type="button" className="lb-round" onClick={() => page(-1)} disabled={ends.start} aria-label={`${site.gallery.previous} ${label}`}><Chevron back /></button>
          <button type="button" className="lb-round" onClick={() => page(1)} disabled={ends.end} aria-label={`${site.gallery.more} ${label}`}><Chevron /></button>
        </div>
      )}
      {cursor.node}
      {viewer}
    </div>
  );
}

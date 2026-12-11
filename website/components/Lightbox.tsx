"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import MediaImage from "@/components/ui/media-image";
import { useSite } from "@/components/SiteProvider";
import type { Asset } from "@/typings/blocks";
import { lockScroll } from "./Shell";

export const Chevron = ({ back = false }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

/** Full-screen viewer: the picture grows out of its tile, swipes sideways, zooms on click; videos play with sound. */
export default function Lightbox({ items, start, from, label, onClose }: {
  items: Asset[]; start: number; from: DOMRect; label: string; onClose: () => void;
}) {
  const site = useSite();
  const [at, setAt] = useState(start);
  const [zoom, setZoom] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [ratios, setRatios] = useState<Record<number, number>>({});
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; dx: number } | null>(null);
  const swiped = useRef(false);
  const grown = useRef(false);

  const show = (i: number) => { setZoom(false); setAt(Math.min(items.length - 1, Math.max(0, i))); };
  const close = () => { setZoom(false); setLeaving(true); setTimeout(onClose, 220); };

  useEffect(() => {
    const before = document.activeElement as HTMLElement;
    lockScroll(true);
    root.current!.focus();
    return () => { lockScroll(false); before?.focus({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(at + 1);
      if (e.key === "ArrowLeft") show(at - 1);
      if (e.key !== "Tab") return;
      // keep focus inside the viewer
      const f = [...root.current!.querySelectorAll<HTMLElement>("button:not(:disabled), video")];
      const i = f.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  // only the video in view plays; with sound if the browser allows it
  useEffect(() => {
    track.current!.querySelectorAll("video").forEach((v) => {
      if (Number(v.dataset.i) !== at) { v.pause(); return; }
      v.muted = false;
      v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    });
    const s = strip.current, t = s?.children[at] as HTMLElement | undefined;
    if (s && t) s.scrollTo({ left: t.offsetLeft - (s.clientWidth - t.offsetWidth) / 2, behavior: grown.current ? "smooth" : "auto" });
  }, [at]);

  // first picture: start where the tile was and grow into place
  useLayoutEffect(() => {
    if (grown.current || !ratios[start]) return;
    grown.current = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = track.current!.querySelector<HTMLElement>(`[data-media="${start}"]`)!;
    const to = el.getBoundingClientRect();
    const s = Math.max(from.width / to.width, from.height / to.height);
    const dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const cx = Math.max(0, (to.width * s - from.width) / 2 / s), cy = Math.max(0, (to.height * s - from.height) / 2 / s);
    el.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, clipPath: `inset(${cy}px ${cx}px round ${8 / s}px)` }, { transform: "none", clipPath: "inset(0 0 round 10px)" }],
      { duration: 520, easing: "cubic-bezier(.16, 1, .3, 1)" },
    );
  }, [ratios]);

  const measure = (i: number, w: number, h: number) => { if (w && h) setRatios((r) => (r[i] ? r : { ...r, [i]: w / h })); };

  const down = (e: React.PointerEvent) => {
    swiped.current = false;
    if (zoom || (e.target as HTMLElement).closest("button") || (e.pointerType === "mouse" && (e.target as HTMLElement).tagName === "VIDEO")) return;
    drag.current = { x: e.clientX, dx: 0 };
  };
  const move = (e: React.PointerEvent) => {
    if (zoom) { // pan: the point under the pointer stays under it
      const el = track.current!.querySelector<HTMLElement>(`[data-media="${at}"]`)!;
      const r = el.parentElement!.getBoundingClientRect();
      el.style.setProperty("--px", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--py", `${((e.clientY - r.top) / r.height) * 100}%`);
      return;
    }
    const d = drag.current;
    if (!d) return;
    d.dx = e.clientX - d.x;
    if (Math.abs(d.dx) < 6) return;
    swiped.current = true;
    const edge = (at === 0 && d.dx > 0) || (at === items.length - 1 && d.dx < 0);
    track.current!.dataset.drag = "";
    track.current!.style.setProperty("--dx", `${edge ? d.dx / 4 : d.dx}px`);
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    delete track.current!.dataset.drag;
    track.current!.style.setProperty("--dx", "0px");
    if (Math.abs(d.dx) > 60) show(at + (d.dx < 0 ? 1 : -1));
  };

  const item = items[at];
  return createPortal(
    <div className={`lightbox${leaving ? " is-leaving" : ""}${zoom ? " is-zoom" : ""}`} role="dialog" aria-modal="true" aria-label={label}
      ref={root} tabIndex={-1} data-lenis-prevent="">
      <div className="lb-glow" aria-hidden="true"><MediaImage key={item.image.url} media={item.image} alt="" sizes="25vw" /></div>

      <header className="lb-top">
        <p aria-live="polite"><b>{item.title}</b><span>{label}</span></p>
        <span className="lb-count">{at + 1} / {items.length}</span>
        <button type="button" className="lb-round" onClick={close} aria-label={site.gallery.close}>
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>

      <div className="lb-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        <div className="lb-track" ref={track} style={{ ["--at" as string]: at }}>
          {items.map((a, i) => (
            <div className="lb-slide" key={i} style={{ ["--n" as string]: i }} inert={i !== at}
              onClick={(e) => { if (e.target === e.currentTarget && !swiped.current) close(); }}>
              {Math.abs(i - at) <= 2 && (
                <div className="lb-media" data-media={i} style={{ ["--r" as string]: ratios[i] ?? 1, visibility: ratios[i] ? undefined : "hidden" }}>
                  {a.video
                    ? <video data-i={i} src={a.video.url} poster={a.image.url} controls loop playsInline preload="metadata"
                        onLoadedMetadata={(e) => measure(i, e.currentTarget.videoWidth, e.currentTarget.videoHeight)} />
                    : <MediaImage media={a.image} alt={a.title} sizes="100vw" unoptimized draggable={false}
                        ref={(el) => { if (el?.complete) measure(i, el.naturalWidth, el.naturalHeight); }}
                        onLoad={(e) => measure(i, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
                        onClick={(e) => { if (!swiped.current) { setZoom((z) => !z); const m = e.currentTarget.parentElement!, r = m.parentElement!.getBoundingClientRect(); m.style.setProperty("--px", `${((e.clientX - r.left) / r.width) * 100}%`); m.style.setProperty("--py", `${((e.clientY - r.top) / r.height) * 100}%`); } }} />}
                </div>
              )}
            </div>
          ))}
        </div>
        <button type="button" className="lb-round lb-prev" onClick={() => show(at - 1)} disabled={at === 0} aria-label={site.gallery.lightboxPrevious}><Chevron back /></button>
        <button type="button" className="lb-round lb-next" onClick={() => show(at + 1)} disabled={at === items.length - 1} aria-label={site.gallery.next}><Chevron /></button>
      </div>

      <div className="lb-strip" ref={strip}>
        {items.map((a, i) => (
          <button type="button" key={i} aria-current={i === at ? "true" : undefined} onClick={() => show(i)} aria-label={a.title}>
            <MediaImage media={a.image} alt="" sizes="6rem" loading="lazy" />
            {a.video && <i className="play" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}

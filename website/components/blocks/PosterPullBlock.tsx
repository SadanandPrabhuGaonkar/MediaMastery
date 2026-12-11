"use client";

import { useEffect, useRef, useState } from "react";
import EmojiCursor from "@/components/EmojiCursor";
import { TLink } from "@/components/Shell";
import Arrow from "@/components/ui/arrow";
import { torn } from "@/lib/paper";
import type { PosterPullBlockProps } from "@/typings/blocks";

/**
 * A stack of posters pasted over the headline: pull them off one by one and the answer is underneath.
 * The headline slides past behind them as the page scrolls.
 */
export default function PosterPullBlock({ block }: { block: PosterPullBlockProps }) {
  const { posters } = block;
  const [gone, setGone] = useState<number[]>([]); // -1 / 1: the side each one left by
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const read = () => {
      const r = box.current!.getBoundingClientRect();
      box.current!.style.setProperty("--run", ((innerHeight - r.top) / (innerHeight + r.height) - 0.5).toFixed(4));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);

  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    e.currentTarget.dataset.drag = "";
    e.currentTarget.style.setProperty("--dx", `${dx}px`);
    e.currentTarget.style.setProperty("--dy", `${dy}px`);
  };
  const up = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current, el = e.currentTarget;
    drag.current = null;
    delete el.dataset.drag;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (e.type !== "pointercancel" && (!d.moved || Math.hypot(dx, dy) > 90)) setGone((g) => [...g, dx < 0 ? -1 : 1]);
    else { el.style.removeProperty("--dx"); el.style.removeProperty("--dy"); }
  };

  // a dragged poster still carries where it was let go: clear that, or it comes back there
  const restore = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.closest("section")!.querySelectorAll<HTMLElement>(".flyer").forEach((f) => { f.style.removeProperty("--dx"); f.style.removeProperty("--dy"); });
    setGone([]);
  };

  const words = block.title.map((line) => line.map((x) => (typeof x === "string" ? x : x.t)).join(""));
  const done = gone.length >= posters.length;
  return (
    <section className="pull" ref={box}>
      <EmojiCursor base="👀" />
      <h2 className="sr-only">{words.join(" ")}</h2>
      <div className="pull-words" aria-hidden="true">
        {words.map((w, i) => <p key={w}>{Array.from({ length: 4 }, (_, k) => <span key={k}>{words[(i + k) % words.length]}</span>)}</p>)}
      </div>
      <div className="pull-stack">
        <div className="pull-under" data-emoji="🎉" inert={!done}>
          <b>{block.revealTitle}</b>
          <ul>{block.links.map((x) => <li key={x.href} data-emoji="🚀"><TLink href={x.href} className="link-line">{x.label}<Arrow /></TLink></li>)}</ul>
          <button type="button" data-emoji="🔁" onClick={restore}>{block.restoreLabel}</button>
        </div>
        {posters.map((p, i) => {
          const off = i < gone.length, top = i === gone.length;
          return (
            <button type="button" key={p.paper} data-emoji="✋" data-emoji-down="✊" className={`flyer flyer-${p.paper}${off ? " is-off" : ""}${top ? " is-top" : ""}`}
              style={{ zIndex: posters.length - i, ["--side" as string]: gone[i] ?? 1, ...(off ? {} : { ["--tilt" as string]: `${[-3, 4, -6][i % 3]}deg` }) }}
              tabIndex={top ? 0 : -1} aria-hidden={!top} aria-label={`${p.lines.join(" ")} ${block.pullLabel}`}
              onPointerDown={top ? down : undefined} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
              onClick={(e) => { if (top && e.detail === 0) setGone((g) => [...g, 1]); /* keyboard */ }}>
              <i className="rim" style={{ clipPath: torn(i + 11, true) }} />
              <span className="sheet" style={{ clipPath: torn(i + 11, false) }}>
                <strong>{p.lines.filter(Boolean).map((l) => <span key={l}>{l}</span>)}</strong>
                <small>{p.foot}</small>
              </span>
            </button>
          );
        })}
      </div>
      <p className="pull-lead">{block.lead}</p>
    </section>
  );
}

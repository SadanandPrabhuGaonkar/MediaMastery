"use client";

import { useRef, useState } from "react";
import EmojiCursor from "@/components/EmojiCursor";
import { TLink } from "@/components/Shell";
import Arrow from "@/components/ui/arrow";
import Title from "@/components/ui/title";
import { torn } from "@/lib/paper";
import type { NotFoundBlockProps } from "@/typings/blocks";

/** 404 as a fly-posted wall: pull the posters off one by one and the ways out are underneath. */
export default function NotFoundBlock({ block }: { block: NotFoundBlockProps }) {
  const { posters } = block;
  const [gone, setGone] = useState<number[]>([]); // -1 / 1: the side each one left by
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const tear = (side: number) => setGone((g) => [...g, side]);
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
    if (!d.moved || Math.hypot(dx, dy) > 90) tear(dx < 0 ? -1 : 1);
    else { el.style.removeProperty("--dx"); el.style.removeProperty("--dy"); }
  };
  // a dragged poster still carries where it was let go: clear that, or it comes back there
  const restore = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.closest("section")!.querySelectorAll<HTMLElement>(".flyer").forEach((f) => { f.style.removeProperty("--dx"); f.style.removeProperty("--dy"); });
    setGone([]);
  };

  return (
    <section className="lost">
      <div className="lost-say">
        <Title as="h1" className="hero-title" lines={block.title} />
        <p data-in="">{block.lead}</p>
        <div className="lost-links" data-in="">
          {block.links.map((x) => <TLink key={x.href} href={x.href} className="link-line">{x.label}<Arrow /></TLink>)}
        </div>
      </div>
      <div className="lost-wall" data-in="">
        <EmojiCursor base="👀" />
        <div className="lost-bare" inert={gone.length < posters.length}>
          <b>{block.bareTitle}</b>
          <ul>{block.exits.map(({ href, label }) => <li key={href}><TLink href={href}>{label}<img src={block.icon.url} alt="" /></TLink></li>)}</ul>
          <button type="button" onClick={restore}>{block.restoreLabel}</button>
        </div>
        {posters.map((p, i) => {
          const off = i < gone.length, top = i === gone.length;
          return (
            <button type="button" key={p.paper} data-emoji="✋" data-emoji-down="✊" className={`flyer flyer-${p.paper}${off ? " is-off" : ""}${top ? " is-top" : ""}`}
              style={{ zIndex: posters.length - i, ["--side" as string]: gone[i] ?? 1, ...(off ? {} : { ["--tilt" as string]: `${[-2, 2.5, -3.5][i % 3]}deg` }) }}
              tabIndex={top ? 0 : -1} aria-hidden={!top} aria-label={`${p.lines.join(" ")} ${block.pullLabel}`}
              onPointerDown={top ? down : undefined} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
              onClick={(e) => { if (top && e.detail === 0) tear(1); /* keyboard */ }}>
              <i className="rim" style={{ clipPath: torn(i + 11, true) }} />
              <span className="sheet" style={{ clipPath: torn(i + 11, false) }}>
                <strong>{p.lines.filter(Boolean).map((l) => <span key={l}>{l}</span>)}</strong>
                <small>{p.foot}</small>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

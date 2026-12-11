"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { hoverScreen } from "@/lib/pointer";
import { Chevron } from "./Lightbox";

/**
 * Replaces the mouse pointer over gallery tiles: the centre says what a click does (open or play),
 * the arrows say the row can be dragged. Mouse only; touch and keyboard are untouched.
 */
export function useViewCursor(canDrag: boolean) {
  const el = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(hoverScreen()), []);

  const off = () => { delete el.current?.dataset.on; delete el.current?.dataset.drag; };

  const move = (e: { clientX: number; clientY: number; target: EventTarget | null; pointerType: string }, dragging = false) => {
    const c = el.current;
    if (!c || e.pointerType !== "mouse") return;
    const tile = (e.target as Element | null)?.closest?.(".shot:not(.has-more, .is-link)");
    if (!tile && !dragging) return off();
    if (!("on" in c.dataset)) { // appear where the pointer is, not fly in from the last spot
      c.style.transition = "none";
      c.style.translate = `${e.clientX}px ${e.clientY}px`;
      void c.offsetWidth;
      c.style.transition = "";
    }
    c.style.translate = `${e.clientX}px ${e.clientY}px`;
    c.dataset.on = "";
    if (dragging) c.dataset.drag = ""; else delete c.dataset.drag;
    if (tile) c.dataset.kind = tile.querySelector("video") ? "play" : "open";
  };

  // scrolling slides the tiles from under a still pointer
  useEffect(() => {
    const check = () => {
      const c = el.current;
      if (!c || !("on" in c.dataset) || "drag" in c.dataset) return;
      const [x, y = 0] = c.style.translate.split(" ").map(parseFloat);
      if (!document.elementFromPoint(x, y)?.closest(".shot:not(.has-more)")) off();
    };
    addEventListener("scroll", check, { passive: true, capture: true });
    return () => removeEventListener("scroll", check, { capture: true });
  }, []);

  const node = ready && createPortal(
    <div className={`view-cursor${canDrag ? " can-drag" : ""}`} ref={el} aria-hidden="true">
      <div>
        <span><Chevron back /></span>
        <b>
          <svg className="i-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6" /></svg>
          <svg className="i-play" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
        </b>
        <span><Chevron /></span>
      </div>
    </div>,
    document.body,
  );

  return { move, off, node, active: ready };
}

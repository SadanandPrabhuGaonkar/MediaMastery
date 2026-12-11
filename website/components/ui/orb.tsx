"use client";

import { hoverScreen } from "@/lib/pointer";

/** The round submit button: it leans towards a pointer anywhere within its reach. */
export default function Orb({ children }: { children: React.ReactNode }) {
  const pull = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !hoverScreen() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${((e.clientX - r.left - r.width / 2) * 0.35).toFixed(1)}px`);
    e.currentTarget.style.setProperty("--y", `${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px`);
  };
  const release = (e: React.PointerEvent<HTMLDivElement>) => { e.currentTarget.style.removeProperty("--x"); e.currentTarget.style.removeProperty("--y"); };
  return (
    <div className="cta-reach" onPointerMove={pull} onPointerLeave={release}>
      <button type="submit" className="cta-orb">
        <span>
          <img src="/img/arrow-up-right.svg" alt="" />
          {children}
        </span>
      </button>
    </div>
  );
}

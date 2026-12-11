"use client";

import { useEffect } from "react";

const RISE = 36; // px an arriving section travels
const FLOOR = 0.3; // never fades further than this, so the page stays continuous
const ease = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };

// Page hand-over: the next section rises into focus while the one above softens.
export default function Stage() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parts = [...document.querySelectorAll<HTMLElement>(".hero, .figures, .services, .featured, .why-open, .manifesto, .process, .crew, .partners, .testimonials, .cta")];
    const lift = new Map<HTMLElement, number>();
    const update = () => {
      const vh = innerHeight;
      for (const el of parts) {
        const r = el.getBoundingClientRect();
        const top = r.top - (lift.get(el) ?? 0), bottom = top + r.height;
        const hero = el.classList.contains("hero"), last = el.classList.contains("cta");
        const arrived = hero ? 1 : ease((vh - top) / (vh * 0.4));
        const staying = last ? 1 : ease(bottom / (vh * 0.4));
        const y = (1 - arrived) * RISE;
        lift.set(el, y);
        el.style.opacity = (FLOOR + (1 - FLOOR) * Math.min(arrived, staying)).toFixed(3);
        el.style.translate = y ? `0 ${y.toFixed(1)}px` : "";
      }
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      parts.forEach((el) => { el.style.opacity = el.style.translate = ""; });
    };
  }, []);
  return null;
}

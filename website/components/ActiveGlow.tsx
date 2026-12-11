"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Phones and tablets have no hover, so the item in focus is marked `data-active` and glows instead.
const ROWS = [ // swipe rows: the card sitting at the snap point
  { row: ".hero-deck", item: ".deck-card", center: false },
  { row: ".featured .card-grid", item: ".card", center: false },
];
const LISTS = [".work-list .card", ".ways > div > a"]; // stacked lists: the one nearest the middle of the screen

export default function ActiveGlow() {
  const path = usePathname();
  useEffect(() => {
    const small = matchMedia("(max-width: 1024px)");
    let raf = 0;
    const mark = (items: HTMLElement[], at: number) => items.forEach((el, i) => {
      el.toggleAttribute("data-active", i === at);
      if (at < 0 || i === at) el.removeAttribute("data-side");
    });
    const nearest = (gaps: number[]) => gaps.reduce((best, g, i) => (g <= gaps[best] ? i : best), 0);
    const update = () => {
      raf = 0;
      for (const { row, item, center } of ROWS) {
        const box = document.querySelector<HTMLElement>(row);
        if (!box) continue;
        const items = [...box.querySelectorAll<HTMLElement>(item)];
        if (!small.matches || box.scrollWidth <= box.clientWidth + 4) { mark(items, -1); continue; }
        const b = box.getBoundingClientRect(), pad = parseFloat(getComputedStyle(box).paddingLeft), max = box.scrollWidth - box.clientWidth;
        const rects = items.map((el) => el.getBoundingClientRect());
        const snaps = rects.map((r) => {
          const left = r.left - b.left + box.scrollLeft;
          return Math.min(max, Math.max(0, center ? left + r.width / 2 - box.clientWidth / 2 : left - pad));
        });
        // at the far end several cards share a snap point; the last one wins
        const at = nearest(snaps.map((s) => Math.abs(s - box.scrollLeft)));
        mark(items, at);
        items.forEach((el, i) => { if (i !== at) el.dataset.side = rects[i].left < rects[at].left ? "before" : "after"; });
      }
      for (const list of LISTS) {
        const items = [...document.querySelectorAll<HTMLElement>(list)];
        const gaps = items.map((el) => { const r = el.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); });
        const at = items.length ? nearest(gaps) : -1;
        mark(items, small.matches && at >= 0 && gaps[at] < innerHeight * 0.4 ? at : -1);
      }
    };
    const ask = () => { raf ||= requestAnimationFrame(update); };
    ask();
    // capture: swipe rows scroll without bubbling
    document.addEventListener("scroll", ask, { capture: true, passive: true });
    addEventListener("resize", ask);
    const grown = new MutationObserver(ask); // page changes and lazy-loaded projects
    grown.observe(document.getElementById("main")!, { childList: true, subtree: true });
    return () => {
      document.removeEventListener("scroll", ask, { capture: true });
      removeEventListener("resize", ask);
      grown.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [path]);
  return null;
}

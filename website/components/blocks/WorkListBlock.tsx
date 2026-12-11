"use client";

import { useEffect, useRef, useState } from "react";
import WorkCard from "@/components/elements/work-card";
import LiquidSearch from "@/components/LiquidSearch";
import type { WorkListBlockProps } from "@/typings/blocks";

const BATCH = 4; // two rows at a time on desktop

export default function WorkListBlock({ block }: { block: WorkListBlockProps }) {
  const sectors = ["", ...new Set(block.works.map((w) => w.sector))]; // "" means every sector
  const [q, setQ] = useState("");
  const [sector, setSector] = useState("");
  const [limit, setLimit] = useState(BATCH);
  const tail = useRef<HTMLDivElement>(null);

  const found = block.works.filter((w) => (!sector || w.sector === sector) && `${w.title} ${w.text}`.toLowerCase().includes(q.trim().toLowerCase()));

  // a new search or sector starts from the top of its results
  useEffect(() => setLimit(BATCH), [q, sector]);

  // the next projects arrive just before the reader gets to the end of the list
  const left = found.length > limit;
  useEffect(() => {
    if (!left) return;
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) setLimit((n) => n + BATCH); }, { rootMargin: "0px 0px 300px 0px" });
    near.observe(tail.current!);
    return () => near.disconnect();
  }, [left, limit]);

  return (
    <section className="work-list">
      <div className="filters" data-in="">
        <div className="tabs" role="group" aria-label={block.sectorLabel} data-lenis-prevent-horizontal="">
          {sectors.map((s) => (
            <button type="button" key={s} aria-pressed={s === sector} onClick={(e) => {
              setSector(s);
              const row = e.currentTarget.parentElement!;
              row.scrollTo({ left: e.currentTarget.offsetLeft - (row.clientWidth - e.currentTarget.offsetWidth) / 2, behavior: "smooth" });
            }}>{s || block.allLabel}</button>
          ))}
        </div>
        <LiquidSearch value={q} onChange={setQ} placeholder={block.searchPlaceholder} label={block.searchLabel} />
      </div>
      {found.length === 0 ? (
        <p className="empty">{block.emptyText} <button onClick={() => { setQ(""); setSector(""); }}>{block.resetLabel}</button></p>
      ) : (
        <div className="card-grid">
          {found.slice(0, limit).map((w, i) => <WorkCard key={w.title + w.text} work={w} index={i} />)}
        </div>
      )}
      {left && <div ref={tail} className="list-tail" aria-hidden="true" />}
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import { TLink } from "@/components/Shell";
import Arrow from "@/components/ui/arrow";
import Title from "@/components/ui/title";
import { torn } from "@/lib/paper";
import type { ThankYouBlockProps } from "@/typings/blocks";

// Paper scraps thrown up when the message lands. Worked out from the index, so server and browser agree.
const scraps = Array.from({ length: 44 }, (_, i) => {
  const r = (n: number) => { const v = Math.sin(i * 73.1 + n * 19.7) * 43758.5453; return v - Math.floor(v); };
  return {
    "--x": `${((r(1) - 0.5) * 46).toFixed(2)}rem`, "--up": `${(8 + r(2) * 18).toFixed(2)}rem`,
    "--turn": `${Math.round((r(3) - 0.5) * 900)}deg`, "--w": `${(0.4 + r(4) * 0.8).toFixed(2)}rem`,
    "--wait": `${(r(5) * 0.18).toFixed(2)}s`, "--c": ["#00b4c7", "#efebe2", "#0a6c78", "#ffffff"][i % 4],
  } as React.CSSProperties;
});

/** The message lands: their brand is pasted up, taped down as received, and the paper flies. */
export default function ThankYouBlock({ block }: { block: ThankYouBlockProps }) {
  const [brief, setBrief] = useState<{ brand: string; services: string[] }>({ brand: "", services: [] });
  useEffect(() => {
    try { const kept = sessionStorage.getItem("mm-brief"); if (kept) setBrief(JSON.parse(kept)); } catch {}
  }, []);
  const brand = brief.brand || block.fallbackBrand;

  return (
    <section className="thanks">
      <div className="thanks-bars" data-in="" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ["--n" as string]: i }} />)}
      </div>
      <div className="thanks-say">
        <Title as="h1" className="hero-title" lines={block.title} />
        <p data-in="">{block.lead}</p>
        <div className="lost-links" data-in="">
          {block.links.map((l) => <TLink key={l.href} href={l.href} className="link-line">{l.label}<Arrow /></TLink>)}
        </div>
      </div>
      <div className="thanks-wall" data-in="">
        <div className="scraps" aria-hidden="true">{scraps.map((s, i) => <i key={i} style={s} />)}</div>
        <div className="slap">
          <i className="rim" style={{ clipPath: torn(21, true) }} />
          <div className="sheet" style={{ clipPath: torn(21, false) }}>
            <p><em style={{ ["--len" as string]: Math.max(8, ...brand.split(/\s+/).map((w) => w.length)) }}>{brand}</em><span>{block.onWall}</span></p>
            {brief.services.length > 0 && <ul>{brief.services.map((s) => <li key={s}>{s}</li>)}</ul>}
          </div>
          <b className="tape tape-note"><span>{block.stamp}</span></b>
          <i className="tape tape-corner" aria-hidden="true"><span /></i>
        </div>
      </div>
    </section>
  );
}

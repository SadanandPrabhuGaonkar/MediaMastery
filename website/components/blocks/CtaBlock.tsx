"use client";

import { useState } from "react";
import { useGo } from "@/components/Shell";
import Orb from "@/components/ui/orb";
import type { CtaBlockProps } from "@/typings/blocks";

// The closing pitch is a blank the visitor fills with their own brand.
export default function CtaBlock({ block }: { block: CtaBlockProps }) {
  const go = useGo();
  const [brand, setBrand] = useState("");
  const name = brand.trim();
  return (
    <section className="cta">
      <form onSubmit={(e) => { e.preventDefault(); go(name ? `/contact?brand=${encodeURIComponent(name)}` : "/contact"); }}>
        <h2 className="title cta-title" data-in="">
          {block.lines.map((l, i) => (
            <span className="ln" key={l}><span style={{ ["--i" as string]: i }} className={i ? "accent" : ""}>{l}</span></span>
          ))}
        </h2>
        <div className="cta-field" data-in="">
          <span className="cta-blank">
            <input value={brand} onChange={(e) => setBrand(e.target.value)} maxLength={20} size={1}
              style={{ ["--len" as string]: Math.max(11, brand.length + 1) }}
              placeholder={block.inputPlaceholder} aria-label={block.inputLabel} autoComplete="organization" spellCheck={false} />
          </span>
        </div>
        <p className="cta-note" aria-live="polite">{name ? block.noteFilled : block.noteEmpty}</p>
        <Orb>{block.buttonLabel}</Orb>
      </form>
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import type { ManifestoBlockProps } from "@/typings/blocks";

/** The statement lights up word by word as it is read. Words wrapped in *asterisks* are accented. */
export default function ManifestoBlock({ block }: { block: ManifestoBlockProps }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current!, words = [...el.children] as HTMLElement[];
    const read = () => {
      const r = el.getBoundingClientRect();
      const t = (innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.3);
      const lit = Math.round(t * words.length);
      words.forEach((w, i) => w.toggleAttribute("data-lit", i < lit));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, []);
  return (
    <section className="manifesto px-(--gutter) pt-[6.5rem] pb-12 tab:pt-20 phone:pt-14 phone:pb-4">
      <p ref={ref} className="max-w-[66rem] font-(family-name:--display) text-[4rem] leading-[1.12] font-normal tab:text-[2.75rem] phone:text-[2rem] phone:leading-[1.16] tiny:text-[1.75rem]">
        {block.text.split(" ").map((word, i) => {
          const accent = word.startsWith("*");
          return <span key={i} className={`transition-opacity duration-[450ms] ease-[ease] [.js_&:not([data-lit])]:opacity-[.16] ${accent ? "accent" : ""}`}>{word.replaceAll("*", "")} </span>;
        })}
      </p>
    </section>
  );
}

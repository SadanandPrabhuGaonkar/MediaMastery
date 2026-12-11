"use client";

import { useEffect, useRef, useState } from "react";
import { TLink, scrollToEl } from "@/components/Shell";
import type { LinkItem } from "@/typings/common";

type Props = { label: string; name: string; parts: { anchor: string; label: string }[]; cta: LinkItem };

export default function SideNav({ label, name, parts, cta }: Props) {
  const [on, setOn] = useState(parts[0].anchor);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const spy = () => {
      const mark = innerHeight * 0.4;
      let i = 0;
      parts.forEach(({ anchor: id }, k) => { if (document.getElementById(id)!.getBoundingClientRect().top < mark) i = k; });
      setOn(parts[i].anchor);
      // the line runs from this section's dot towards the next as you read through it
      const dots = bar.current!.querySelectorAll<HTMLElement>("button");
      const r = document.getElementById(parts[i].anchor)!.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (mark - r.top) / r.height));
      const next = dots[i + 1] ?? dots[i];
      bar.current!.style.setProperty("--read", `${dots[i].offsetTop - dots[0].offsetTop + (next.offsetTop - dots[i].offsetTop) * t}px`);
    };
    addEventListener("scroll", spy, { passive: true });
    spy();
    return () => removeEventListener("scroll", spy);
  }, [parts]);
  useEffect(() => {
    const box = bar.current!, el = box.querySelector<HTMLElement>("[aria-current]");
    if (el && box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - 20, behavior: "smooth" });
  }, [on]);
  return (
    <nav className="side" aria-label={label} ref={bar}>
      <div className="side-head">
        <p><b>{name}</b></p>
      </div>
      <div className="side-list">
        <i className="side-rail" aria-hidden="true"><i /></i>
        {parts.map((p, k) => (
          <button key={p.anchor} aria-current={on === p.anchor ? "true" : undefined}
            className={k < parts.findIndex((x) => x.anchor === on) ? "is-read" : ""}
            onClick={() => scrollToEl(document.getElementById(p.anchor)!)}>{p.label}</button>
        ))}
      </div>
      <TLink href={cta.href} className="side-cta">{cta.label}<img src="/img/arrow-up-right.svg" alt="" /></TLink>
    </nav>
  );
}

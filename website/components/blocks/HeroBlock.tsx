"use client";

import { hoverScreen } from "@/lib/pointer";
import { useEffect, useRef, useState } from "react";
import { TLink } from "@/components/Shell";
import MediaImage from "@/components/ui/media-image";
import type { HeroBlockProps } from "@/typings/blocks";

const EVERY = 5000;

export default function HeroBlock({ block }: { block: HeroBlockProps }) {
  const [at, setAt] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const n = block.works.length;
  // phones swipe through every case study; wider screens show two and page with the arrows
  const [swipe, setSwipe] = useState(false);
  useEffect(() => {
    const phone = matchMedia("(max-width: 767px)");
    const read = () => setSwipe(phone.matches);
    read(); phone.addEventListener("change", read);
    // the lifted corner belongs to the opening screen
    const past = () => document.documentElement.classList.toggle("past-hero", scrollY > innerHeight * 0.3);
    past(); addEventListener("scroll", past, { passive: true });
    return () => { phone.removeEventListener("change", read); removeEventListener("scroll", past); document.documentElement.classList.remove("past-hero"); };
  }, []);

  useEffect(() => {
    const el = ref.current!;
    if (!hoverScreen() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const loop = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      el.style.setProperty("--mx", x.toFixed(4)); el.style.setProperty("--my", y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    el.addEventListener("pointermove", move);
    return () => { el.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  // phone arrows: bring the neighbour of the focused card to the front of the swipe row
  const deck = useRef<HTMLDivElement>(null);
  const step = (by: number) => {
    const row = deck.current!;
    const cards = [...row.querySelectorAll<HTMLElement>(".deck-card")];
    const next = cards[(Math.max(0, cards.findIndex((c) => c.hasAttribute("data-active"))) + by + n) % n];
    row.scrollTo({ left: next.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: "smooth" });
  };

  // the case studies play through on their own; pointing at them or swiping holds the clock
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = ref.current!, row = deck.current!;
    const parts = [row, section.querySelector<HTMLElement>(".deck-steps")!];
    let id = 0, held = false;
    const wait = () => {
      clearTimeout(id);
      id = window.setTimeout(() => {
        const seen = !document.hidden && !document.documentElement.classList.contains("intro-on") && section.getBoundingClientRect().bottom > innerHeight * 0.5;
        if (seen && !held) { if (swipe) step(1); else setAt((a) => (a + 1) % n); }
        wait();
      }, EVERY);
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") held = true; };
    const leave = () => { held = false; wait(); };
    row.addEventListener("pointerenter", enter);
    row.addEventListener("pointerleave", leave);
    row.addEventListener("scroll", wait, { passive: true });
    parts.forEach((el) => el.addEventListener("click", wait));
    wait();
    return () => {
      clearTimeout(id);
      row.removeEventListener("pointerenter", enter);
      row.removeEventListener("pointerleave", leave);
      row.removeEventListener("scroll", wait);
      parts.forEach((el) => el.removeEventListener("click", wait));
    };
  }, [swipe, n]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="hero" ref={ref}>
      <div className="hero-bg">
        <div data-parallax="9">
          {block.video
            ? <video src={block.video.url} poster={block.image.url} autoPlay muted loop playsInline />
            : <MediaImage media={block.image} fill sizes="max(125vw, 225vh)" fetchPriority="high" />}
        </div>
        <i className="hero-light" aria-hidden="true" />
      </div>
      <div className="hero-copy">
        <h1 className="title hero-title" data-in="">
          {block.titleLines.map((l, i) => (
            <span className="ln" key={l}><span style={{ ["--i" as string]: i }} className={i >= block.accentFrom ? "accent" : ""}>{l}</span></span>
          ))}
        </h1>
        <p data-in="">{block.lead}</p>
      </div>
      <div className="hero-deck" ref={deck} data-in="" data-lenis-prevent-horizontal="">
        <div className="deck-arrows">
          <button aria-label={block.previousLabel} onClick={() => setAt((at + n - 1) % n)}><img src="/img/arrow-right.svg" alt="" /></button>
          <button aria-label={block.nextLabel} onClick={() => setAt((at + 1) % n)}><img src="/img/arrow-right.svg" alt="" /></button>
        </div>
        {block.works.map((w, i) => {
          const pos = (i - at + n) % n;
          return (
            <TLink key={`${w.title}-${i}`} href={w.href} className="deck-card" data-pos={pos === n - 1 ? "out" : pos}
              tabIndex={swipe || pos < 2 ? 0 : -1} aria-hidden={!swipe && pos > 1} aria-label={`${w.title} ${block.cardLabelSuffix}`} draggable={false}>
              <MediaImage media={w.image} alt="" sizes="(min-width: 1025px) 30vw, (min-width: 768px) 70vw, 110vw" />
              <span>{w.title}<i aria-hidden="true"><img src="/img/arrow-up-right.svg" alt="" /></i></span>
            </TLink>
          );
        })}
      </div>
      <div className="deck-steps" data-in="">
        <button type="button" aria-label={block.previousCaseLabel} onClick={() => step(-1)}><img src="/img/arrow-right.svg" alt="" /></button>
        <button type="button" aria-label={block.nextCaseLabel} onClick={() => step(1)}><img src="/img/arrow-right.svg" alt="" /></button>
      </div>
    </section>
  );
}

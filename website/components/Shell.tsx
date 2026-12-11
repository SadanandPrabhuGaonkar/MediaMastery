"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useSite } from "@/components/SiteProvider";
import Sweep from "./Sweep";

const Go = createContext<(href: string) => void>(() => {});
export const useGo = () => useContext(Go);

/** A link that plays the growth-chart sweep before changing page. */
export function TLink({ href, children, onClick, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const go = useGo();
  return (
    <a href={href} {...rest} onClick={(e) => {
      onClick?.(e);
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      go(href);
    }}>{children}</a>
  );
}

let lenis: Lenis | null = null;
export const lockScroll = (on: boolean) => {
  document.documentElement.classList.toggle("locked", on);
  if (on) lenis?.stop(); else lenis?.start();
};
export const scrollToEl = (el: HTMLElement, offset = -96) => {
  const top = el.getBoundingClientRect().top + scrollY + offset;
  if (lenis) lenis.scrollTo(top, { duration: 1 }); else scrollTo({ top });
};

export default function Shell({ children }: { children: React.ReactNode }) {
  // what the sweep says on the way to each page: plain words, then the punch in teal
  const lines: Record<string, string[]> = useSite().pageChange;
  const router = useRouter();
  const path = usePathname();
  const [wipe, setWipe] = useState<"idle" | "in" | "out">("idle");
  const busy = useRef(false);
  const [line, setLine] = useState<string[]>(["", ""]);

  const go = useCallback((href: string) => {
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname) {
      const section = url.hash && document.querySelector<HTMLElement>(url.hash);
      if (section) scrollToEl(section);
      else lenis ? lenis.scrollTo(0, { duration: 1 }) : scrollTo({ top: 0 });
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { router.push(href); return; }
    if (busy.current) return;
    busy.current = true;
    setLine(lines[url.pathname] ?? (url.pathname.startsWith("/work/") ? lines["/work/*"] : ["", ""]));
    setWipe("in");
    router.prefetch(href);
    setTimeout(() => router.push(href), 1250); // bars filled, and the line has had time to be read
  }, [router, lines]);

  // smooth scroll + the end of the intro
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tick: ((t: number) => void) | undefined;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.11 });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    const root = document.documentElement;
    // while the intro is up, Intro decides when the page is ready
    if (root.classList.contains("intro-on")) lockScroll(true);
    else root.classList.add("ready");
    return () => {
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // every new page: reset scroll, open the wipe, wire the motion attributes
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    scrollTo(0, 0);
    lockScroll(document.documentElement.classList.contains("intro-on"));
    // arriving with a #section: be there before the curtain lifts
    const section = location.hash && document.querySelector<HTMLElement>(location.hash);
    if (section) requestAnimationFrame(() => {
      lenis?.resize(); // it still holds the previous page's height
      const top = section.getBoundingClientRect().top + scrollY - 96;
      lenis ? lenis.scrollTo(top, { immediate: true, force: true }) : scrollTo({ top });
    });
    if (busy.current) {
      // let the new page paint first, so the reveal doesn't stutter
      setTimeout(() => requestAnimationFrame(() => setWipe("out")), 100);
      setTimeout(() => { setWipe("idle"); busy.current = false; }, 1200);
    }

    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.setAttribute("data-shown", "");
        seen.unobserve(el);
        const to = Number(el.dataset.count);
        if (to) {
          const n = { v: Number(el.dataset.from ?? 0) };
          gsap.to(n, { v: to, duration: 1.4, ease: "power3.out", onUpdate: () => { el.textContent = `${Math.round(n.v)}+`; } });
        }
      }
    }, { rootMargin: "0px 0px -8% 0px" });

    const watch = () => document.querySelectorAll<HTMLElement>("[data-in]:not([data-shown])").forEach((el) => seen.observe(el));
    const waiting = !document.documentElement.classList.contains("ready") && document.documentElement.classList.contains("intro-on");
    const start = waiting ? undefined : setTimeout(watch, busy.current ? 520 : 40);
    if (waiting) addEventListener("mm:ready", watch, { once: true });
    // content added later (load more, filters)
    const added = new MutationObserver(() => { if (document.documentElement.classList.contains("ready")) watch(); });
    added.observe(document.body, { childList: true, subtree: true });

    const ctx = gsap.context(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amount = Number(el.dataset.parallax) || 8;
        gsap.fromTo(el, { yPercent: -amount }, {
          yPercent: amount, ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-grow]").forEach((el) => {
        gsap.fromTo(el, { scale: 0.88 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 20%", scrub: true } });
      });
    });

    return () => { clearTimeout(start); removeEventListener("mm:ready", watch); seen.disconnect(); added.disconnect(); ctx.revert(); };
  }, [path]);

  return (
    <Go.Provider value={go}>
      {children}
      <div className={`wipe wipe-${wipe}`} aria-hidden="true">
        <Sweep state={wipe} />
        <div className="wipe-say">
          <p><span>{line[0]}</span> <em>{line[1]}</em></p>
        </div>
      </div>
    </Go.Provider>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { margin, paintPoster, postersFrom } from "@/lib/posters";
import { useSite } from "@/components/SiteProvider";
import { createRip, createTear } from "@/lib/tear";
import { lockScroll } from "./Shell";

const WAIT = 10; // seconds before the poster tears itself
const NICK = 0.075; // the little rip already started, which invites a pull
const rip = createRip();

export default function Intro() {
  const site = useSite();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const html = document.documentElement, box = root.current!;
    if (!html.classList.contains("intro-on")) return;
    const canvas = document.createElement("canvas");
    box.prepend(canvas);
    const tear = createTear(canvas);
    let raf = 0, dead = false;
    // Sound is on unless muted during this visit. Browsers still hold it until the first click, drag or key press.
    const sound = box.querySelector<HTMLButtonElement>(".tear-sound")!;
    const hand = box.querySelector<HTMLElement>(".tear-hand")!;
    const skipButton = box.querySelector<HTMLElement>(".tear-skip")!;
    skipButton.style.setProperty("--done", "0");
    const label = () => {
      sound.dataset.muted = String(rip.muted());
      sound.setAttribute("aria-label", rip.muted() ? site.intro.soundOn : site.intro.soundOff);
    };
    // if audio is still held, the first press on the speaker only releases it
    let held = false;
    const press = () => { held = !rip.on(); };
    const toggle = () => { if (!(held && !rip.muted())) rip.mute(!rip.muted()); held = false; rip.arm(); label(); };
    label();
    rip.arm();
    sound.addEventListener("pointerdown", press);
    sound.addEventListener("click", toggle);

    const end = () => {
      localStorage.setItem("mm-poster", String(Number(localStorage.getItem("mm-poster") ?? 0) + 1));
      html.classList.remove("intro-on", "intro-live", "intro-falling", "tearing");
      lockScroll(false);
      rip.hush();
    };
    // the controls leave as the paper does, not when it has finished falling
    const leave = () => html.classList.add("intro-falling");
    const reveal = () => { leave(); html.classList.add("ready"); dispatchEvent(new Event("mm:ready")); };
    if (!tear) { reveal(); end(); canvas.remove(); return; }

    const n = Number(localStorage.getItem("mm-poster") ?? 0);
    const art = document.createElement("canvas");
    const posters = postersFrom(site.intro), poster = posters[n % posters.length];
    box.style.setProperty("--paper", poster.paper);
    box.style.setProperty("--ink", poster.ink);
    const font = getComputedStyle(html).getPropertyValue("--agency") || "sans-serif";
    const W = () => box.clientWidth, H = () => box.clientHeight;
    const print = (t: number) => { paintPoster(art, W(), H(), Math.min(devicePixelRatio || 1, 2), poster, site.intro.posterNote, font, t); tear.print(art); };
    const size = () => {
      box.style.setProperty("--m", `${margin(W())}px`);
      tear.resize(W(), H()); print(9);
      // the hand waits just below the start of the rip and shows which way to pull
      const tip = tear.tipAt(NICK), a = tear.along();
      hand.style.left = `${Math.max(12, tip.x - 28)}px`;
      hand.style.top = `${tip.y + 18}px`;
      hand.style.setProperty("--dx", `${a.x * 56}px`);
      hand.style.setProperty("--dy", `${a.y * 56}px`);
    };

    let p = 0, target = NICK, stick = 0.015, fall = -1, auto = false, start = 0, last = 0, printed = false;
    let waited = 0;
    let from: { x: number; y: number; at: number; moved: boolean } | null = null;

    const frame = (now: number) => {
      if (dead) return;
      const t = (now - start) / 1000, dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (t < 1) print(t);
      else if (!printed) { printed = true; print(9); }

      // the ring round Skip fills while nobody is pulling; when it closes, the poster goes
      sound.toggleAttribute("data-held", !rip.on() && !rip.muted());
      if (fall < 0 && !auto && !from) {
        waited += dt;
        skipButton.style.setProperty("--done", String(Math.min(1, waited / WAIT)));
        if (waited >= WAIT) { leave(); auto = true; }
      }

      if (fall < 0) {
        if (auto) target = Math.min(1, target + dt * (0.25 + target * 1.5));
        // paper catches, then gives way
        const before = p;
        if (target - p > stick) { p += (target - p) * 0.55; stick = 0.006 + Math.random() * 0.035; tear.spray(p, 5); }
        else p += (target - p) * Math.min(1, dt * 3);
        const speed = (p - before) / Math.max(dt, 0.001);
        if (p > NICK + 0.02) { html.classList.add("tearing"); if (speed > 0.15) tear.spray(p, 1); }
        rip.set(speed);
        if (p > 0.7) { fall = 0; auto = false; tear.spray(p, 30); reveal(); }
      } else {
        fall += dt / 1.35;
        p = Math.min(1.12, p + dt * 1.25);
        rip.set(Math.max(0, 1.4 - fall * 4));
        if (fall >= 1) { dead = true; end(); canvas.remove(); tear.destroy(); return; }
      }
      tear.draw(p, Math.max(0, fall), t, dt);
      raf = requestAnimationFrame(frame);
    };

    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      rip.arm();
      from = { x: e.clientX, y: e.clientY, at: Math.max(p, NICK), moved: false };
      box.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!from) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y, a = tear.along();
      const pull = Math.max(dx * a.x + dy * a.y, dx, Math.abs(dy) * 0.8);
      if (Math.hypot(dx, dy) > 6) from.moved = true;
      if (!from.moved) return; // a click is not a tear
      target = Math.max(target, Math.min(1, from.at + pull / (W() * 0.92)));
    };
    const up = () => {
      from = null; rip.arm();
    };
    const wheel = (e: WheelEvent) => { rip.arm(); target = Math.min(1, target + Math.abs(e.deltaY) / 1600); };
    const key = (e: KeyboardEvent) => { if (dead) return; /* the poster is gone: leave typing alone */ if (["Enter", " ", "Escape", "ArrowRight", "ArrowDown"].includes(e.key)) { e.preventDefault(); rip.arm(); auto = true; } };
    const skip = () => { rip.arm(); leave(); auto = true; };
    

    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("wheel", wheel, { passive: true });
    addEventListener("keydown", key);
    skipButton.addEventListener("click", skip);
    addEventListener("resize", size);

    (window as unknown as { __mmIntro?: boolean }).__mmIntro = true;
    Promise.race([document.fonts.load(`100px ${font}`), new Promise((r) => setTimeout(r, 1200))]).finally(() => {
      if (dead) return;
      lockScroll(true);
      size(); print(0);
      start = last = performance.now();
      tear.draw(0, 0, 0, 0);
      html.classList.add("intro-live");
      raf = requestAnimationFrame(frame);
    });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      sound.removeEventListener("pointerdown", press);
      sound.removeEventListener("click", toggle);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("wheel", wheel);
      removeEventListener("keydown", key);
      skipButton.removeEventListener("click", skip);
      removeEventListener("resize", size);
      canvas.remove();
      tear.destroy();
      rip.hush();
    };
  }, [site]);

  return (
    <div className="intro" ref={root}>
      {/* icons: Phosphor, MIT */}
      <span className="tear-hand" aria-hidden="true"><svg className="grab" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M188,80a27.79,27.79,0,0,0-13.36,3.4,28,28,0,0,0-46.64-11A28,28,0,0,0,80,92v20H68a28,28,0,0,0-28,28v12a88,88,0,0,0,176,0V108A28,28,0,0,0,188,80Zm12,72a72,72,0,0,1-144,0V140a12,12,0,0,1,12-12H80v24a8,8,0,0,0,16,0V92a12,12,0,0,1,24,0v28a8,8,0,0,0,16,0V92a12,12,0,0,1,24,0v28a8,8,0,0,0,16,0V108a12,12,0,0,1,24,0Z" /></svg></span>
      <button type="button" className="tear-sound"><svg className="on" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM32,96H72v64H32ZM144,207.64,88,164.09V91.91l56-43.55Zm54-106.08a40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.58,24,24,0,0,0,0-31.72,8,8,0,0,1,12-10.58ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z" /></svg><svg className="off" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M53.92,34.62A8,8,0,1,0,42.08,45.38L73.55,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V175.09l42.08,46.29a8,8,0,1,0,11.84-10.76ZM32,96H72v64H32ZM144,207.64,88,164.09V95.89l56,61.6Zm42-63.77a24,24,0,0,0,0-31.72,8,8,0,1,1,12-10.57,40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.59Zm-80.16-76a8,8,0,0,1,1.4-11.23l39.85-31A8,8,0,0,1,160,32v74.83a8,8,0,0,1-16,0V48.36l-26.94,21A8,8,0,0,1,105.84,67.91ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z" /></svg><span aria-hidden="true">{site.intro.soundHint}</span></button>
      <button type="button" className="tear-skip">
        <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20.5" /><circle className="done" cx="22" cy="22" r="20.5" pathLength="1" /></svg>
        <span>{site.intro.skip}</span>
      </button>
    </div>
  );
}

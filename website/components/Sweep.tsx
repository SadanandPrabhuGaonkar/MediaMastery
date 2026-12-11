"use client";

import { useEffect, useRef } from "react";

const BARS = 9;
const STAGGER = 32; // ms between neighbouring bars, the rightmost leads
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The slanted growth bars of the page change. Drawn on one canvas, each colour as a single path:
 * separate skewed elements showed hairlines of the page behind them where they met.
 */
export default function Sweep({ state }: { state: "idle" | "in" | "out" }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    if (state === "idle") { g.clearRect(0, 0, canvas.width, canvas.height); return; }

    const teal = getComputedStyle(canvas).getPropertyValue("--teal").trim();
    const duration = state === "in" ? 600 : 680;
    let frame = 0, clock = 0, last: number | undefined;

    const draw = (now: number) => {
      // a slow frame (the new page mounting) must not make the bars jump
      clock += last === undefined ? 0 : Math.min(now - last, 34);
      last = now;

      const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const lean = Math.tan((-12 * Math.PI) / 180);
      // the slant shifts the ends of the row sideways, more the taller the screen: reach past both edges by that much
      const over = Math.max(0.14 * w, Math.abs(lean) * (h / 2) + rem);
      const tall = h + 4 * rem, left = -over, bar = (w + 2 * over) / BARS, band = 0.625 * rem;
      const tops = Array.from({ length: BARS }, (_, i) => {
        const p = ease(Math.min(1, Math.max(0, (clock - (BARS - 1 - i) * STAGGER) / duration)));
        return -2 * rem + (state === "in" ? (1 - p) * (tall + rem) : -p * (tall + rem));
      });

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.transform(1, 0, lean, 1, -lean * (h / 2), 0);

      const strip = (colour: string, offset: number, height: number, alpha = 1) => {
        g.beginPath();
        tops.forEach((y, i) => g.rect(left + i * bar, y + offset, bar + 1, height));
        g.globalAlpha = alpha;
        g.fillStyle = colour;
        g.fill();
      };
      strip("#06171c", 0, tall);
      strip(teal, band, band, 0.25);
      strip(teal, 0, band);           // lit tip
      strip(teal, tall - band, band); // and tail

      if (clock < duration + (BARS - 1) * STAGGER) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    const redraw = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    addEventListener("resize", redraw);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", redraw); };
  }, [state]);

  return <canvas ref={ref} className="wipe-bars" />;
}

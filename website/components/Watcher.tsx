"use client";

import { hoverScreen } from "@/lib/pointer";
import { useEffect, useRef, useState } from "react";
import { fill } from "@/lib/site";
import { useSite } from "@/components/SiteProvider";
import { scrollToEl } from "./Shell";

type Mood = "idle" | "typing" | "ready" | "dozing" | "oops";

const EVERY = 3200; // ms each line stays up

// the little sign at the far end, one per mood
const signs: Record<Mood, string> = {
  idle: "M12 6v12M7 13l5 5 5-5",
  typing: "M5 19l1-4L16 5l3 3L9 18zM13.5 7.5l3 3",
  ready: "M4 12l16-7-6 15-2.5-6zM11.5 14L20 5",
  oops: "M12 6v8M12 18v.2",
  dozing: "M8 8h8l-8 8h8",
};

const needed = (form: HTMLFormElement) => {
  const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement | null)?.value.trim() ?? "";
  return [["name", !!v("name")], ["brand", !!v("brand")], ["email", /^\S+@\S+\.\S+$/.test(v("email"))], ["phone", v("phone").replace(/\D/g, "").length >= 4]] as const;
};

/**
 * Stands where "Let’s collaborate" would on the contact page itself: a pair of eyes waiting on the form.
 * They follow the pointer, read along while you type, doze if left alone, and cheer when it is ready.
 * A press takes you to the next empty field, or sends.
 */
export default function Watcher({ className }: { className: string }) {
  // things it says (site settings): each list takes turns, so keep lines short enough for the pill
  const { lines, ...words } = useSite().watcher;
  const el = useRef<HTMLButtonElement>(null);
  const [say, setSay] = useState(lines.idle[0]);
  const [mood, setMood] = useState<Mood>("idle");
  const [over, setOver] = useState(false);
  const [done, setDone] = useState(0);

  useEffect(() => {
    const me = el.current!;
    let pointer: [number, number] | null = null, quiet = performance.now();
    const form = () => document.querySelector<HTMLFormElement>(".brief form");
    const field = () => { const a = document.activeElement as HTMLInputElement | null; return a && a.closest(".brief form") && ["name", "brand", "email", "phone", "message"].includes(a.name) ? a : null; };
    let was = "", since = 0;

    const look = () => {
      const f = field();
      let target = pointer;
      if (f) { // read along: roughly where the cursor is in the field
        const r = f.getBoundingClientRect();
        target = [r.left + Math.min(r.width, 12 + f.value.length * 8), r.top + r.height / 2];
      }
      if (!target) return;
      me.querySelectorAll<HTMLElement>(".eye").forEach((eye) => {
        const r = eye.getBoundingClientRect(), dx = target![0] - (r.left + r.width / 2), dy = target![1] - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d / 120);
        eye.style.setProperty("--lx", `${((dx / d) * reach).toFixed(3)}`);
        eye.style.setProperty("--ly", `${((dy / d) * reach).toFixed(3)}`);
      });
    };

    const think = () => {
      const f = form();
      if (!f) return;
      const need = needed(f), count = need.filter(([, ok]) => ok).length, at = field();
      setDone(count / need.length);
      const m: Mood = f.querySelector('[role="alert"]') && count < need.length ? "oops"
        : count === need.length ? "ready"
        : at ? "typing"
        : performance.now() - quiet > 9000 ? "dozing"
        : "idle";
      const pool = (m === "typing" ? at!.name : m === "idle" && count ? "going" : m) as keyof typeof lines;
      if (pool !== was) { was = pool; since = performance.now(); }
      const turn = Math.floor((performance.now() - since) / EVERY);
      let line = lines[pool][turn % lines[pool].length].replace("{left}", String(need.length - count));
      // once it knows a name, it uses it
      const typed = at?.value.trim().split(/\s+/)[0] ?? "";
      if (turn % 2 === 0 && typed.length > 1 && typed.length <= 10) line = at!.name === "name" ? fill(words.greetName, { name: typed }) : at!.name === "brand" ? fill(words.greetBrand, { name: typed }) : line;
      setMood(m); setSay(line);
      look();
    };

    const stir = () => { quiet = performance.now(); setTimeout(think, 0); };
    const move = (e: PointerEvent) => { pointer = [e.clientX, e.clientY]; if (performance.now() - quiet > 9000) stir(); else { quiet = performance.now(); look(); } };
    const events = ["input", "focusin", "focusout", "click", "keydown"];
    events.forEach((n) => document.addEventListener(n, stir));
    addEventListener("pointermove", move, { passive: true });
    addEventListener("scroll", look, { passive: true });
    const tick = setInterval(think, 600);
    think();
    return () => {
      events.forEach((n) => document.removeEventListener(n, stir));
      removeEventListener("pointermove", move); removeEventListener("scroll", look); clearInterval(tick);
    };
  }, []);

  const press = () => {
    const f = document.querySelector<HTMLFormElement>(".brief form");
    if (!f) return;
    const next = needed(f).find(([, ok]) => !ok)?.[0];
    if (!next) return f.requestSubmit();
    const input = f.elements.namedItem(next) as HTMLInputElement;
    input.focus({ preventScroll: true });
    scrollToEl(input, -innerHeight * 0.4);
  };

  const shown = over && mood !== "typing" ? (done === 1 ? words.hoverReady : words.hover) : say;

  return (
    <button type="button" ref={el} className={`watcher is-${mood} ${className}`} onClick={press} onPointerEnter={(e) => e.pointerType === "mouse" && hoverScreen() && setOver(true)} onPointerLeave={() => setOver(false)}
      style={{ ["--done" as string]: done }} aria-label={done === 1 ? words.sendLabel : words.nextLabel}>
      <span className="eyes" aria-hidden="true"><i className="eye"><b /></i><i className="eye"><b /></i></span>
      <span className="watcher-say" aria-hidden="true"><span key={shown}>{shown}</span></span>
      <span className="watcher-end" aria-hidden="true">
        <svg className="ring" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" /><circle cx="16" cy="16" r="14" pathLength={1} /></svg>
        <svg className="sign" key={mood} viewBox="0 0 24 24"><path d={signs[mood]} /></svg>
      </span>
    </button>
  );
}

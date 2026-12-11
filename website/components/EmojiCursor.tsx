"use client";

import { useEffect, useRef } from "react";
import { hoverScreen } from "@/lib/pointer";

/**
 * Swaps the mouse pointer for an emoji inside the section it is placed in. Anything inside can pick its own
 * with data-emoji, and another while pressed with data-emoji-down. Mouse only; touch and keyboard are untouched.
 */
export default function EmojiCursor({ base }: { base: string }) {
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const me = el.current!, area = me.parentElement!;
    if (!hoverScreen()) return;
    let at: [number, number] | null = null, pressed = false;

    const hide = () => { delete me.dataset.on; };
    const show = (target: Element | null) => {
      if (!at || !target || !area.contains(target)) return hide();
      const own = target.closest<HTMLElement>("[data-emoji]");
      const face = (pressed && own?.dataset.emojiDown) || own?.dataset.emoji || base;
      const b = me.firstElementChild as HTMLElement;
      if (b.textContent !== face) { // a little hop as the face changes
        b.textContent = face;
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) b.animate([{ scale: 0.5, rotate: "-20deg" }, { scale: 1, rotate: "0deg" }], { duration: 350, easing: "cubic-bezier(.3,1.6,.5,1)" });
      }
      me.style.translate = `${at[0]}px ${at[1]}px`;
      me.dataset.on = "";
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      at = [e.clientX, e.clientY];
      pressed = e.buttons === 1;
      show(e.target as Element);
    };
    const press = (e: PointerEvent) => { pressed = e.type === "pointerdown"; show(e.target as Element); };
    // scrolling slides the page from under a still pointer
    const scrolled = () => { if (at) show(document.elementFromPoint(at[0], at[1])); };

    area.classList.add("has-emoji");
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerdown", press);
    area.addEventListener("pointerup", press);
    area.addEventListener("pointerleave", hide);
    addEventListener("scroll", scrolled, { passive: true });
    return () => {
      area.classList.remove("has-emoji");
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerdown", press);
      area.removeEventListener("pointerup", press);
      area.removeEventListener("pointerleave", hide);
      removeEventListener("scroll", scrolled);
    };
  }, [base]);

  return <span className="emoji-cursor" ref={el} aria-hidden="true"><b /></span>;
}

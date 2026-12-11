"use client";

// The Media Mastery mark, redrawn as vector from the 417×287 PNG in the Figma file.
import { useSite } from "@/components/SiteProvider";

export const MARK_A = "M242 230C380 177 480 115 576 35L564 18L660 0L615 84L603 69C500 150 400 210 289 255V417H149V61C200 103 265 134 335 150L249 188L197 153V369H242Z";
export const MARK_B = "M330 281L567 140V371H613V114L660 84L659 418H520V225C470 238 420 270 383 312Z";

export default function Mark({ className, word = false }: { className?: string; word?: boolean }) {
  const site = useSite();
  return (
    <span className={`mark ${className ?? ""}`}>
      <svg viewBox="149 0 511 418" aria-hidden="true">
        <path d={MARK_A} pathLength={1} />
        <path d={MARK_B} pathLength={1} />
      </svg>
      {word && <span className="mark-word">{site.brand.wordmark}</span>}
    </span>
  );
}

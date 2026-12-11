import type { TitleLines } from "@/typings/common";

/** Headline whose lines rise out of a mask. Each entry is one line; `{ t }` runs are accented. */
export default function Title({ as: Tag = "h2", lines, className = "h2" }: { as?: "h1" | "h2" | "h3"; className?: string; lines: TitleLines }) {
  return (
    <Tag className={`title ${className}`} data-in="">
      {lines.map((line, i) => (
        <span className="ln" key={i}>
          <span style={{ ["--i" as string]: i }}>
            {line.map((p, j) => typeof p === "string" ? p : <em key={j} className={p.soft ? "soft" : "accent"}>{p.t}</em>)}
          </span>
        </span>
      ))}
    </Tag>
  );
}

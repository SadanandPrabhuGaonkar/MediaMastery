import { torn } from "@/lib/paper";
import type { Figure } from "@/typings/blocks";

/** The key figures, printed and pasted up like the posters that open the site. Used everywhere figures appear. */
export default function FigureWall({ figures }: { figures: Figure[] }) {
  return (
    <dl className="wall">
      {figures.map((s, i) => (
        <div key={s.label} className={`paste paste-${s.paper}`} data-in="" style={{ ["--i" as string]: i }}>
          <i className="rim" style={{ clipPath: torn(i + 1, true) }} aria-hidden="true" />
          <div className="sheet" style={{ clipPath: torn(i + 1, false) }}>
            <dt>{s.poster.map((l) => <span key={l}>{l}</span>)}</dt>
            <dd data-in="" data-count={s.value} data-from={s.from}>{s.value}+</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

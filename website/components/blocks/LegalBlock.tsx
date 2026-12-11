import { TLink } from "@/components/Shell";
import Title from "@/components/ui/title";
import type { LegalBlockProps } from "@/typings/blocks";

const copy = "leading-[1.65] text-(--text-2)";

// Breadcrumb, large left title, one narrow column of sections.
export default function LegalBlock({ block }: { block: LegalBlockProps }) {
  return (
    <article className="legal max-w-[calc(46.75rem+var(--gutter)*2)] px-(--gutter) pt-40 pb-20 wrap-anywhere phone:pt-28 phone:pb-10">
      <p className="crumb" data-in=""><TLink href="/">{block.homeLabel}</TLink><span>/</span><b>{block.title}</b></p>
      <Title as="h1" className="h1" lines={[[block.title]]} />
      {block.sections.map((s) => (
        <section key={s.heading} className="mb-16 phone:mb-10" data-in="">
          <h2 className="mb-6 text-[1.5rem] leading-[1.2] tracking-[.008em]">{s.heading}</h2>
          {s.body.map((part, i) => part.list
            ? <ul key={i} className="list-none [p+&]:mt-3">{part.list.map((line) => <li key={line} className={copy}>{line}</li>)}</ul>
            : <p key={i} className={`${copy} [p+&]:mt-3 [ul+&]:mt-3`}>{part.text}</p>)}
        </section>
      ))}
      <p className="legal-note text-[.875rem] leading-[1.65] text-(--muted)">{block.note}</p>
    </article>
  );
}

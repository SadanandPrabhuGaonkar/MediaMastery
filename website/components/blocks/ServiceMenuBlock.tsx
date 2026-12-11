"use client";

import { useState } from "react";
import { useGo } from "@/components/Shell";
import Title from "@/components/ui/title";
import type { ServiceMenuBlockProps } from "@/typings/blocks";

/** Every service and what comes with it. Ticked ones travel to the contact form. */
export default function ServiceMenuBlock({ block }: { block: ServiceMenuBlockProps }) {
  const go = useGo();
  const [picked, setPicked] = useState<string[]>([]);
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const query = picked.map((s) => `service=${encodeURIComponent(s)}`).join("&");
    go(query ? `/contact?${query}` : "/contact");
  };
  return (
    <section className="menu-of">
      <Title className="display" lines={block.title} />
      <form onSubmit={send}>
        <ul>
          {block.services.map((s) => (
            <li key={s.name} data-in="">
              <label>
                <input type="checkbox" checked={picked.includes(s.name)}
                  onChange={(e) => setPicked((p) => (e.target.checked ? [...p, s.name] : p.filter((x) => x !== s.name)))} />
                <h3>{s.name}</h3>
                <span className="menu-of-what">
                  <span>{s.line}</span>
                  <span className="menu-of-list">{s.includes?.map((x) => <span key={x}>{x}</span>)}</span>
                </span>
                <i aria-hidden="true" />
              </label>
            </li>
          ))}
        </ul>
        <div className="menu-of-bar" data-ready={picked.length > 0 || undefined}>
          <p aria-live="polite">{picked.length ? picked.join(" · ") : block.emptyText}</p>
          <button type="submit">{block.sendLabel}<img src="/img/arrow-up-right.svg" alt="" /></button>
        </div>
      </form>
    </section>
  );
}

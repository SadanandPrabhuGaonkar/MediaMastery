"use client";

import { useEffect, useRef, useState } from "react";
import { countries, flag } from "@/lib/countries";
import { useSite } from "@/components/SiteProvider";

/** An example mobile number for a country, without its dial code. The phone data loads only when this page needs it. */
async function exampleFor(iso: string) {
  const [{ getExampleNumber }, { default: examples }] = await Promise.all([
    import("libphonenumber-js/min"),
    import("libphonenumber-js/mobile/examples"),
  ]);
  const n = getExampleNumber(iso as Parameters<typeof getExampleNumber>[0], examples);
  return n?.formatInternational().replace(/^\+\d+\s/, "") ?? "";
}

/** Country code with a searchable list of every country, and a number field that shows that country's pattern. */
export default function PhoneField({ error }: { error?: string }) {
  const words = useSite().phoneField;
  const [iso, setIso] = useState("IN");
  const [example, setExample] = useState("");
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const number = useRef<HTMLInputElement>(null);
  const country = countries.find((c) => c.iso === iso)!;

  const want = q.trim().toLowerCase(), digits = want.replace(/\D/g, "");
  // names that start with the search come first; "91" or "+91" finds by code
  const found = !want ? countries : countries
    .filter((c) => c.name.toLowerCase().includes(want) || c.iso.toLowerCase() === want || (digits && c.dial.slice(1).startsWith(digits)))
    .sort((a, b) => Number(!a.name.toLowerCase().startsWith(want)) - Number(!b.name.toLowerCase().startsWith(want)));

  useEffect(() => {
    let current = true;
    exampleFor(iso).then((e) => current && setExample(e)).catch(() => {});
    return () => { current = false; };
  }, [iso]);

  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, [open]);

  // keep the highlighted country in view
  useEffect(() => {
    const ul = list.current, li = ul?.children[at] as HTMLElement | undefined;
    if (!ul || !li) return;
    if (li.offsetTop < ul.scrollTop || li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop - ul.clientHeight / 2 + li.offsetHeight / 2;
  }, [at, open, q]);

  const show = () => { setQ(""); setAt(countries.findIndex((c) => c.iso === iso)); setOpen(true); };
  const pick = (next: string) => { setIso(next); setOpen(false); number.current?.focus(); };

  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setAt((i) => Math.min(found.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)))); }
    if (e.key === "Enter") { e.preventDefault(); if (found[at]) pick(found[at].iso); }
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); toggle.current?.focus(); }
    if (e.key === "Tab") setOpen(false);
  };

  return (
    <div className="field field-phone">
      <div className="dial" ref={box}>
        <button type="button" ref={toggle} className="dial-toggle" aria-haspopup="listbox" aria-expanded={open} aria-label={`${words.codeLabel} ${country.name} ${country.dial}`}
          onClick={() => (open ? setOpen(false) : show())}>
          <span aria-hidden="true">{flag(iso)}</span>{country.dial}<img src="/img/chevron-down.svg" alt="" />
        </button>
        <input type="hidden" name="code" value={country.dial} />
        <input type="hidden" name="country" value={iso} />
        {open && (
          <div className="dial-pop" data-lenis-prevent="">
            <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={keys} placeholder={words.search}
              role="combobox" aria-expanded="true" aria-controls="dial-list" aria-activedescendant={found[at] ? `dial-${found[at].iso}` : undefined} aria-label={words.searchLabel} />
            <ul id="dial-list" role="listbox" aria-label={words.listLabel} ref={list}>
              {found.map((c, i) => (
                <li key={c.iso} id={`dial-${c.iso}`} role="option" aria-selected={c.iso === iso} className={i === at ? "is-at" : ""}
                  onPointerMove={() => i !== at && setAt(i)} onClick={() => pick(c.iso)}>
                  <span aria-hidden="true">{flag(c.iso)}</span><b>{c.name}</b><i>{c.dial}</i>
                </li>
              ))}
            </ul>
            {found.length === 0 && <p>{words.empty}</p>}
          </div>
        )}
      </div>
      <div className="dial-number">
        <input id="phone" ref={number} name="phone" type="tel" inputMode="tel" placeholder={example} autoComplete="tel-national" aria-invalid={!!error} />
        <label htmlFor="phone">{words.label}</label>
      </div>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}

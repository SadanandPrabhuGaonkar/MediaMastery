"use client";

import { useEffect, useRef, useState } from "react";
import PhoneField from "@/components/PhoneField";
import { useGo } from "@/components/Shell";
import Orb from "@/components/ui/orb";
import { torn } from "@/lib/paper";
import type { ContactFormBlockProps } from "@/typings/blocks";

/** The visitor's campaign, printed while they type: the same torn paper as the posters on the site. */
function Preview({ brand, picked, words }: { brand: string; picked: string[]; words: ContactFormBlockProps["preview"] }) {
  const name = brand.trim() || words.fallbackBrand;
  return (
    <div className="proof" aria-hidden="true">
      <div className="paste proof-sheet" data-in="">
        <i className="rim" style={{ clipPath: torn(7, true) }} />
        <div className="sheet" style={{ clipPath: torn(7, false) }}>
          <p className="proof-line">
            <span>{words.opening}</span>
            {/* long names shrink to stay on the sheet */}
            <em key={brand ? "typed" : "blank"} className={brand.trim() ? "" : "is-blank"} style={{ ["--len" as string]: Math.max(8, ...name.split(/\s+/).map((w) => w.length)) }}>{name}</em>
            <span>{words.closing}</span>
          </p>
          <ul>
            {picked.length ? picked.map((s) => <li key={s}>{s}</li>) : <li className="is-blank">{words.emptyServices}</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function ContactFormBlock({ block }: { block: ContactFormBlockProps }) {
  const go = useGo();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [brand, setBrand] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const sending = useRef(false);

  // arriving from the closing pitch or the services list: carry the brand name and ticks over
  useEffect(() => {
    const query = new URLSearchParams(location.search), from = query.get("brand");
    if (from) setBrand(from.slice(0, 60));
    const ticked = query.getAll("service").filter((s) => block.services.some((x) => x.name === s));
    if (ticked.length) setPicked(ticked);
  }, [block.services]);

  // A valid form is sent to /api/contact, and the thank-you page only opens once it is saved.
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, d = new FormData(form), v = (k: string) => String(d.get(k) ?? "").trim();
    const bad: Record<string, string> = {};
    if (!v("name")) bad.name = block.errors.name;
    if (!v("brand")) bad.brand = block.errors.brand;
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) bad.email = block.errors.email;
    if (v("phone").replace(/\D/g, "").length < 4 || /[^\d\s()+.-]/.test(v("phone"))) bad.phone = block.errors.phone;
    setErrors(bad);
    const first = Object.keys(bad)[0];
    if (first) (form.elements.namedItem(first) as HTMLElement).focus();
    else {
      if (sending.current) return;
      sending.current = true; setFailed(false);
      const sent = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v("name"), brand: v("brand"), email: v("email"), phone: v("phone"), code: v("code"), country: v("country"), message: v("message"), services: d.getAll("services"), website: v("website") }),
      }).then((r) => r.ok).catch(() => false);
      sending.current = false;
      if (!sent) { setFailed(true); return; }
      // the thank-you page pastes their brand up
      try { sessionStorage.setItem("mm-brief", JSON.stringify({ brand: v("brand"), services: d.getAll("services") })); } catch {}
      go("/thank-you");
    }
  };

  const field = (name: "name" | "brand" | "email", props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <input id={name} name={name} placeholder=" " aria-invalid={!!errors[name]} {...props} />
      <label htmlFor={name}>{block.fields[name]}</label>
      {errors[name] && <small role="alert">{errors[name]}</small>}
    </div>
  );

  return (
    <section className="brief">
      <form className="form" onSubmit={submit} noValidate>
        <fieldset className="picks" data-in="">
          <legend>{block.legend}</legend>
          {block.services.map((s) => (
            <label key={s.name}>
              <input type="checkbox" name="services" value={s.name} checked={picked.includes(s.name)}
                onChange={(e) => setPicked((p) => (e.target.checked ? [...p, s.name] : p.filter((x) => x !== s.name)))} />
              <span>{s.name}</span>
            </label>
          ))}
        </fieldset>
        <div className="form-fields" data-in="">
          {field("name", { autoComplete: "name" })}
          {field("brand", { autoComplete: "organization", value: brand, maxLength: 40, onChange: (e) => setBrand(e.target.value) })}
          {field("email", { type: "email", autoComplete: "email" })}
          <PhoneField error={errors.phone} />
          {/* a field only a script would fill in; the server drops those messages */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
          <div className="field field-wide">
            <textarea id="message" name="message" placeholder=" " rows={4} />
            <label htmlFor="message">{block.fields.message}</label>
          </div>
        </div>
        <div className="form-send" data-in="">
          {failed ? <p role="alert">{block.errors.send}</p> : <p>{block.requiredNote}</p>}
          <Orb>{block.submitLabel}</Orb>
        </div>
      </form>
      <Preview brand={brand} picked={picked} words={block.preview} />
    </section>
  );
}

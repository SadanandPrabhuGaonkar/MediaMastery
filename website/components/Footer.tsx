"use client";

import { useSite } from "@/components/SiteProvider";
import Mark from "./Mark";
import { TLink } from "./Shell";

export default function Footer() {
  const site = useSite();
  const words = site.footer;
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand"><TLink href="/" aria-label={words.homeLabel}><Mark word /></TLink></div>
        <div className="footer-cols">
          {words.columns.map((c) => (
            <div key={c.title}>
              <h3>{c.title}</h3>
              {c.links.map((l) => <TLink key={l.href} href={l.href}>{l.label}</TLink>)}
            </div>
          ))}
          <div>
            <h3>{words.followTitle}</h3>
            {/* Profile addresses are not in the design yet. */}
            <div className="socials">
              {words.social.map((s) => (
                <a key={s.icon} href={s.href} target="_blank" rel="noreferrer" aria-label={s.name}>
                  <img className={s.icon} src={`/img/${s.icon}.svg`} alt="" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="footer-base">
        <span>{words.copyright}</span>
        <span>
          {words.legal.map((l) => <TLink key={l.href} href={l.href}>{l.label}</TLink>)}
        </span>
      </div>
    </footer>
  );
}

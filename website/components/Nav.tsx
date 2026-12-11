"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import Mark from "./Mark";
import { TLink, lockScroll } from "./Shell";
import Watcher from "./Watcher";

export default function Nav() {
  const site = useSite();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    let last = scrollY, run = 0; // distance travelled in the current direction
    const on = () => {
      const y = scrollY, d = y - last;
      last = y;
      if (!d) return;
      run = Math.sign(d) === Math.sign(run) ? run + d : d;
      // different points for on and off, so small wobbles never flick the bar
      setSolid((was) => (was ? y > 8 : y > 40));
      if (y < 160) setHidden(false);
      else if (run > 64) setHidden(true);
      else if (run < -32) setHidden(false);
    };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => { setOpen(false); setHidden(false); }, [path]);

  const toggle = () => { lockScroll(!open); setOpen(!open); };
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { lockScroll(false); setOpen(false); } };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      {/* on the contact page the bar stays put, so the watcher can see you fill the form */}
      <header className={`nav${hidden && !open && path !== "/contact" ? " is-hidden" : ""}${solid && !open ? " is-solid" : ""}`}>
        <TLink href="/" className="nav-logo" aria-label={site.nav.homeLabel}><Mark word /></TLink>
        <nav aria-label={site.nav.mainLabel}>
          {site.nav.links.map((l) => l.href === "/contact" && path === "/contact" ? <Watcher key={l.href} className="in-bar" /> : (
            <TLink key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}
              className={l.href === "/contact" ? "nav-cta" : ""}>
              {l.label}
              {l.href === "/contact" && <img src="/img/arrow-up-right.svg" alt="" />}
            </TLink>
          ))}
        </nav>
        {path === "/contact" && !open && <Watcher className="by-burger" />}
        <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? site.nav.closeLabel : site.nav.openLabel} onClick={toggle}>
          <span /><span />
        </button>
      </header>
      <div id="menu" className={`menu${open ? " is-open" : ""}`} inert={!open}>
        {site.nav.links.map((l, i) => (
          <TLink key={l.href} href={l.href} style={{ ["--i" as string]: i }}
            onClick={() => { lockScroll(false); setOpen(false); }}>{l.label}</TLink>
        ))}
      </div>
    </>
  );
}

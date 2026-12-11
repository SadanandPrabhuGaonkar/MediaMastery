"use client";

import { useEffect, useRef, useState } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

type Shape = { L: number; R: number; T: number; h: number; B: number; k: number; reach: number; soft: number; pour: number; rad: number; crisp: number };

/**
 * The field and the divider as one liquid surface. Both are distance fields (a rounded field, and
 * everything under the line) melted together by `k`; the outline is traced where the result is zero.
 * `reach` lets the melt start as a bead under the middle and travel to both ends, with no jumps.
 */
function surface(x0: number, x1: number, { L, R, T, h, B, k, reach, soft, pour, rad, crisp }: Shape) {
  const mid = (L + R) / 2, wide = (R - L) / 2;
  const y0 = Math.floor(T) - 3.5, step = 1.25;
  // the underside of the field runs down past the line, leaving two straight sides
  const foot = T + h + (B + 2 * rad - T - h) * pour, cy = (T + foot) / 2, tall = (foot - T) / 2;
  const round = h / 2 + (rad - h / 2) * pour; // from a full pill to an ordinary corner
  const nx = Math.ceil((x1 - x0) / step), ny = Math.ceil((B + 4 - y0) / step);
  const dx = (x1 - x0) / nx;
  const at = (x: number, y: number) => {
    const qx = Math.abs(x - mid) - (wide - round), qy = Math.abs(y - cy) - (tall - round);
    const field = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - round;
    const under = B - y;
    const m = k * (1 - smooth(reach - soft, reach, Math.abs(x - mid)));
    if (m < 0.01) return Math.min(field, under);
    const e = Math.max(m - Math.abs(field - under), 0) / m;
    const melted = Math.min(field, under) - (e * e * m) / 4;
    if (!crisp) return melted;
    // as it settles, the melted join becomes a true circular corner
    const corner = field < m && under < m ? m - Math.hypot(m - field, m - under) : Math.min(field, under);
    return melted + (corner - melted) * crisp;
  };
  const v = new Float64Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v[j * (nx + 1) + i] = at(x0 + i * dx, y0 + j * step) || 1e-6;

  // marching squares: crossings live on grid edges, and each cell links the ones it holds
  const pts = new Map<number, [number, number]>(), links = new Map<number, number[]>();
  const cross = (i: number, j: number, down: boolean) => {
    const n = j * (nx + 1) + i, id = n * 2 + (down ? 1 : 0);
    if (!pts.has(id)) {
      const a = v[n], b = v[down ? n + nx + 1 : n + 1], f = a / (a - b);
      pts.set(id, [x0 + (i + (down ? 0 : f)) * dx, y0 + (j + (down ? f : 0)) * step]);
    }
    return id;
  };
  const join = (a: number, b: number) => {
    (links.get(a) ?? links.set(a, []).get(a)!).push(b);
    (links.get(b) ?? links.set(b, []).get(b)!).push(a);
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = j * (nx + 1) + i;
    const tl = v[n] < 0, tr = v[n + 1] < 0, br = v[n + nx + 2] < 0, bl = v[n + nx + 1] < 0;
    const e: number[] = [];
    if (tl !== tr) e.push(cross(i, j, false));
    if (tr !== br) e.push(cross(i + 1, j, true));
    if (bl !== br) e.push(cross(i, j + 1, false));
    if (tl !== bl) e.push(cross(i, j, true));
    if (e.length === 2) join(e[0], e[1]);
    else if (e.length === 4) {
      const centre = v[n] + v[n + 1] + v[n + nx + 1] + v[n + nx + 2] < 0;
      if (centre === tl) { join(e[0], e[1]); join(e[2], e[3]); } else { join(e[0], e[3]); join(e[1], e[2]); }
    }
  }
  const seen = new Set<number>();
  const walk = (start: number) => {
    const line: number[] = [];
    for (let c: number | undefined = start; c !== undefined; c = links.get(c)!.find((n) => !seen.has(n))) { seen.add(c); line.push(c); }
    return line;
  };
  const text = (ids: number[]) => ids.map((id) => { const [x, y] = pts.get(id)!; return `${x.toFixed(2)} ${y.toFixed(2)}`; }).join("L");
  let d = "";
  // the divider first (it runs edge to edge), then anything still floating free
  const ends = [...links].filter(([, l]) => l.length === 1).map(([id]) => id).sort((a, b) => pts.get(a)![0] - pts.get(b)![0]);
  // only a free end that sits on the line itself starts the divider; any other loose end is never joined to the left edge
  for (const id of ends) {
    if (seen.has(id)) continue;
    const [, y] = pts.get(id)!;
    d += Math.abs(y - B) < 2 ? `M0 ${B}L${text(walk(id))}` : `M${text(walk(id))}`;
  }
  for (const id of links.keys()) if (!seen.has(id)) d += `M${text(walk(id))}Z`;
  return d;
}

export default function LiquidSearch({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const motion = useRef({ p: 0, v: 0 });
  const [focus, setFocus] = useState(false);
  const open = focus || value !== "";

  useEffect(() => {
    const el = box.current!, art = svg.current!, row = el.parentElement!;
    const [base, glow] = ["base", "glow"].map((c) => art.querySelector<SVGPathElement>(`.ls-${c}`)!);
    const grad = art.querySelector("linearGradient")!;
    let frame = 0, last = 0;

    const draw = () => {
      // phones: the field has its own row and a plain outline
      if (getComputedStyle(art).display === "none") { el.removeAttribute("style"); return; }
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const p = motion.current.p;
      const shut = 2.75 * rem, wide = 19 * rem;
      el.style.width = `${shut + (wide - shut) * smooth(0, 0.85, p)}px`;
      // closed it sits flush with the grid; open it steps in so both feet of the shape have room
      el.style.marginRight = `${1.5 * rem * smooth(0, 0.8, p)}px`;
      const W = row.clientWidth, B = row.clientHeight - 0.5;
      const L = el.offsetLeft + 0.5, R = el.offsetLeft + el.offsetWidth - 0.5;
      const T = el.offsetTop + 0.5, h = el.offsetHeight - 1, mid = (L + R) / 2;
      // the contents settle into the middle of the finished shape, which reaches down to the line
      el.style.setProperty("--sink", `${((B - T - h) / 2) * smooth(0.3, 1, p)}px`);
      const soft = 4 * rem;
      const rad = 0.825 * rem, crisp = smooth(0.6, 0.95, p);
      // wide enough to bridge the gap while liquid, then down to the corner radius
      const k = (2.5 * rem + (rad - 2.5 * rem) * crisp) * smooth(0.12, 0.6, p);
      const reach = 8 + ((R - L) / 2 + 2.5 * rem + soft) * smooth(0.22, 1, p);
      const x0 = Math.max(0, Math.floor(L - 4 * rem));
      const d = surface(x0, W, { L, R, T, h, B, k, reach, soft, pour: smooth(0.4, 0.82, p), rad, crisp });
      base.setAttribute("d", d);
      glow.setAttribute("d", d);
      // the light is centred on the field and dies away evenly to both sides
      const span = (R - L) / 2 + 6 * rem;
      grad.setAttribute("x1", String(mid - span));
      grad.setAttribute("x2", String(mid + span));
      art.style.setProperty("--lit", String(smooth(0, 0.75, p)));
    };

    // a critically damped spring: it can be reversed half way without a jolt
    const goal = open ? 1 : 0, w = 7.2;
    const tick = (now: number) => {
      const m = motion.current;
      let dt = last ? Math.min(0.034, (now - last) / 1000) : 1 / 60;
      last = now;
      for (; dt > 0; dt -= 0.004) {
        const s = Math.min(dt, 0.004);
        m.v += (w * w * (goal - m.p) - 2 * w * m.v) * s;
        m.p += m.v * s;
      }
      const done = Math.abs(goal - m.p) < 0.002 && Math.abs(m.v) < 0.02;
      if (done) { m.p = goal; m.v = 0; }
      draw();
      if (!done) frame = requestAnimationFrame(tick);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) motion.current = { p: goal, v: 0 };
    draw();
    if (motion.current.p !== goal) frame = requestAnimationFrame(tick);

    const size = new ResizeObserver(draw);
    // the shape is traced from the layout, so it is traced again whenever any part of the row settles or moves
    // (tabs arriving from the CMS, fonts loading, the field changing width), not only when the row itself resizes
    size.observe(row);
    size.observe(el);
    for (const c of Array.from(row.children)) size.observe(c);
    let live = true;
    document.fonts?.ready.then(() => { if (live) draw(); });
    addEventListener("load", draw);
    return () => { live = false; removeEventListener("load", draw); cancelAnimationFrame(frame); size.disconnect(); };
  }, [open]);

  return (
    <>
      <svg className="ls-art" ref={svg} aria-hidden="true">
        <defs>
          <linearGradient id="ls-line" gradientUnits="userSpaceOnUse" y1="0" y2="0">
            <stop offset="0" stopColor="#00b4c7" stopOpacity="0" />
            <stop offset=".24" stopColor="#00b4c7" />
            <stop offset=".5" stopColor="#e9fdff" />
            <stop offset=".76" stopColor="#00b4c7" />
            <stop offset="1" stopColor="#00b4c7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="ls-base" />
        <path className="ls-glow" stroke="url(#ls-line)" />
      </svg>
      <div className="searchbox" ref={box} data-open={open ? "" : undefined}>
        <label className="search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></svg>
          {/* the hidden copy sizes the input to its words, so icon and words centre as one */}
          <span className="search-text" data-text={value || placeholder}>
            <input size={1} value={value} onChange={(e) => onChange(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
              onKeyDown={(e) => { if (e.key === "Escape") { onChange(""); e.currentTarget.blur(); } }} placeholder={placeholder} aria-label={label} />
          </span>
        </label>
      </div>
    </>
  );
}

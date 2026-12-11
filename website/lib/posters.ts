import type { Site } from "@/lib/site";

// Campaign posters for the intro: each visit shows the next one. Add an entry to add a poster.
// Just the headline, a lot of air, and one supporting line set small at the foot.
const teal = { paper: "#00b4c7", ink: "#050708", hot: "#ffffff" };
const cream = { paper: "#efebe2", ink: "#0d1214", hot: "#007f91" };
const night = { paper: "#11191b", ink: "#ffffff", hot: "#00b4c7" };

// `set` is the side of the grid the headline hangs from. The words come from the site settings.
const themes: Record<string, typeof teal> = { teal, cream, night };
export const postersFrom = (intro: Site["intro"]) =>
  intro.posters.map((p) => ({ ...(themes[p.theme] ?? teal), set: p.set, lines: p.lines }));
export type Poster = ReturnType<typeof postersFrom>[number];

// The poster's outer margin; the controls over it use the same one (--m in globals.css).
export const margin = (W: number) => (W < 768 ? 17 : Math.max(29, W * 0.045));

// Paints a printed poster. `t` (seconds) sets the type line by line.
// Creases and bends are added by the tear itself (lib/tear.ts), so the print stays flat here.
export function paintPoster(c: HTMLCanvasElement, W: number, H: number, k: number, p: Poster, note: string[], display: string, t: number) {
  const g = c.getContext("2d")!;
  c.width = Math.round(W * k); c.height = Math.round(H * k);
  g.scale(k, k);
  g.fillStyle = p.paper; g.fillRect(0, 0, W, H);

  const m = margin(W), narrow = W < 768;
  const ease = (from: number, length = 0.35) => 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - from) / length)), 3);
  g.textAlign = "left"; g.textBaseline = "alphabetic";

  // Grid: one tight margin, the headline as large as the sheet allows, and the foot
  // left clear for the tear, the hand and the services.
  const LEAD = 0.9, column = W - m * 2;
  const controls = Math.max(14, m * 0.6) + 44;
  g.font = `100px ${display}`;
  // phones and upright tablets stack one word to a line, which lets the type grow
  const rows = p.lines.flatMap((line, i) =>
    (H > W ? line.split(" ") : [line]).map((text) => ({ text: text.toUpperCase(), hot: i === p.lines.length - 1 })));
  const cap = g.measureText("H").actualBoundingBoxAscent / 100;
  const tall = (rows.length - 1) * LEAD + cap;
  const widest = Math.max(...rows.map((r) => g.measureText(r.text).width));
  // top-left starts level with the controls; right-hand settings clear them
  let from = p.set === "left" && !narrow ? Math.max(14, m * 0.6) : controls + (narrow ? 24 : H > W ? 64 : m * 0.4);
  const to = H * 0.8 - Math.min(H * 0.36, W * 0.55) * 0.075 - 30; // just above the start of the rip
  let size = Math.min((column / widest) * 100, (to - from) / tall);
  // a first line long enough to reach the speaker and Skip drops below them instead
  if (!narrow && from < controls && m + (g.measureText(rows[0].text).width * size) / 100 > W - m - 150) {
    from = controls + m * 0.4;
    size = Math.min(size, (to - from) / tall);
  }
  g.font = `${size}px ${display}`;
  const spare = to - from - size * tall;
  const first = from + (p.set === "left" && !narrow ? 0 : spare / 2) + size * cap;

  rows.forEach((row, i) => {
    const a = ease(0.1 + i * 0.12), y = first + i * size * LEAD + (1 - a) * size * 0.25;
    g.globalAlpha = a;
    g.fillStyle = row.hot ? p.hot : p.ink;
    // line the ink itself up with the margin, not the font's side bearings
    const box = g.measureText(row.text);
    g.fillText(row.text, p.set === "left" ? m + box.actualBoundingBoxLeft : W - m - box.actualBoundingBoxRight, y);
  });

  // the supporting line: small, bottom right, wrapped to fit
  const small = narrow ? 15 : Math.max(16, W * 0.0125), measure = narrow ? column * 0.82 : W * 0.5;
  g.font = `${small}px ${display}`;
  const foot: string[] = [];
  for (const sentence of note) {
    let row = "";
    for (const word of sentence.toUpperCase().split(" ")) {
      const next = row ? `${row} ${word}` : word;
      if (row && g.measureText(next).width > measure) { foot.push(row); row = word; }
      else row = next;
    }
    foot.push(row);
  }
  g.fillStyle = p.ink; g.globalAlpha = ease(0.5) * 0.85;
  foot.forEach((row, i) => g.fillText(row, W - m - g.measureText(row).width, H - m * (narrow ? 1.2 : 0.8) - (foot.length - 1 - i) * small * 1.35));
  g.globalAlpha = 1;

  // paper grain
  const tile = document.createElement("canvas"); tile.width = tile.height = 160;
  const tg = tile.getContext("2d")!, d = tg.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() < 0.5 ? 0 : 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 20;
  }
  tg.putImageData(d, 0, 0);
  g.fillStyle = g.createPattern(tile, "repeat")!; g.fillRect(0, 0, W, H);
}

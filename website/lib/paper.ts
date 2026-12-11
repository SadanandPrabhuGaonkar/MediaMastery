// A ragged paper edge as a clip-path. Seeded by `seed`, so server and browser draw the same tear.
// The white fibre layer underneath uses the same line, reaching a few pixels further.
export function torn(seed: number, rim: boolean) {
  const rand = (n: number) => { const v = Math.sin(seed * 91.7 + n * 47.3) * 43758.5453; return v - Math.floor(v); };
  const steps = 64, edge: string[] = [];
  for (let k = steps; k >= 0; k--) {
    const wave = Math.sin(k * 0.19 + seed) * 5 + Math.sin(k * 0.53 + seed * 3) * 2.5;
    const lift = 16 + wave + rand(k) * 4 - (rim ? 2 + rand(k + 99) * 6 : 0);
    edge.push(`${((k / steps) * 100).toFixed(2)}% calc(100% - ${lift.toFixed(1)}px)`);
  }
  return `polygon(0 0, 100% 0, ${edge.join(", ")})`;
}

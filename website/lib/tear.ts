// A sheet of paper torn along a rising diagonal, drawn in raw WebGL.
// Everything that bends is computed here per frame; the shader only paints print, fibre and shade.

const VS = `
attribute vec2 p; attribute vec2 uv; attribute vec3 m;
uniform vec2 res; uniform vec2 off; uniform float size;
varying vec2 vUv; varying vec3 vM;
void main(){ vUv=uv; vM=m; vec2 q=(p+off)/res*2.0-1.0; gl_Position=vec4(q.x,-q.y,0.0,1.0); gl_PointSize=size; }`;
const FS = `
precision mediump float;
uniform sampler2D tex; uniform sampler2D relief; uniform vec2 bendBy; uniform int mode; uniform float alpha;
varying vec2 vUv; varying vec3 vM;   // vM = distance from torn edge, fibre width, shade
float h(vec2 v){ return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453); }
float noise(vec2 v){ vec2 i=floor(v), f=fract(v); f=f*f*(3.0-2.0*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
  if(mode==1){ gl_FragColor=vec4(0.0,0.0,0.0,alpha); return; }
  if(mode==2){ gl_FragColor=vec4(vec3(0.95,0.93,0.89)*alpha,alpha); return; }
  float n=noise(gl_FragCoord.xy*0.45), n2=noise(gl_FragCoord.xy*0.12);
  if(vM.x < n*2.2-0.4) discard;
  // the sheet is creased: the print follows each fold, and light catches one side of it
  vec2 slope=texture2D(relief,vUv).rg*2.0-1.0;
  vec3 c=texture2D(tex,vUv+slope*bendBy).rgb;
  float light=dot(slope,vec2(-0.55,-0.83));
  c=c*(1.0+light*0.2)+light*0.025;
  float lip=vM.y + (n2-0.5)*7.0 + (n-0.5)*3.0;
  if(vM.x < lip) c=vec3(0.95,0.93,0.89) - 0.14*n - 0.1*smoothstep(lip*0.6,lip,vM.x);
  c*=vM.z;
  gl_FragColor=vec4(c,1.0);
}`;

const ROWS = [0, 2, 5, 9, 14, 20, 28, 40, 55, 75, 105, 150, 230, 380, 700, 1];
type Fleck = { x: number; y: number; vx: number; vy: number; life: number; size: number };

export function createTear(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const loc = (n: string) => gl.getUniformLocation(prog, n);
  const u = { res: loc("res"), off: loc("off"), size: loc("size"), mode: loc("mode"), alpha: loc("alpha"), bendBy: loc("bendBy") };
  const relief = gl.createTexture()!;
  gl.uniform1i(loc("tex"), 0); gl.uniform1i(loc("relief"), 1);
  const buffer = gl.createBuffer()!, index = gl.createBuffer()!, texture = gl.createTexture()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  ([["p", 2, 0], ["uv", 2, 8], ["m", 3, 16]] as const).forEach(([name, n, at]) => {
    const a = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 28, at);
  });
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let W = 0, H = 0, len = 0, ex = 1, ey = 0, nx = 0, ny = 1, margin = 0, cols = 0, far = 0, count = 0, y0 = 0;
  let jag: Float32Array, fibre: Float32Array[], hair: Float32Array, verts: Float32Array[] = [];
  const flecks: Fleck[] = [];

  const noise = (step: number, amp: number, n: number) => {
    const knots = Array.from({ length: Math.ceil((n * 4) / step) + 2 }, () => (Math.random() - 0.5) * 2 * amp);
    return (i: number) => { const x = (i * 4) / step, k = Math.floor(x), f = x - k; return knots[k] * (1 - f) + knots[k + 1] * f; };
  };

  // A height map of pasted paper (soft swells plus sharp folds), stored as its slope.
  function crumple() {
    const gw = 360, gh = Math.min(720, Math.max(120, Math.round((gw * H) / W))), cell = W / gw;
    const lattice = Float32Array.from({ length: 64 * 64 }, () => Math.random() - 0.5);
    const smooth = (x: number, y: number) => {
      const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u2 = fx * fx * (3 - 2 * fx), v2 = fy * fy * (3 - 2 * fy);
      const at = (a: number, b: number) => lattice[(b & 63) * 64 + (a & 63)];
      return (at(i, j) * (1 - u2) + at(i + 1, j) * u2) * (1 - v2) + (at(i, j + 1) * (1 - u2) + at(i + 1, j + 1) * u2) * v2;
    };
    const unit = Math.min(1200, Math.max(W, H * 0.7));
    const folds = Array.from({ length: 6 }, (_, i) => {
      const a = Math.random() * Math.PI;
      return { x: Math.random() * W, y: Math.random() * H, c: Math.cos(a), s: Math.sin(a), wide: unit * (0.035 + Math.random() * 0.05), tall: (i % 2 ? -1 : 1) * (2 + Math.random() * 3), reach: unit * (0.12 + Math.random() * 0.25) };
    });
    const height = new Float32Array(gw * gh);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const x = i * cell, y = (j * H) / gh;
      let z = smooth(x / 230, y / 230) * 16 + smooth(x / 95 + 17, y / 95 + 5) * 2.5;
      for (const f of folds) {
        const dx = x - f.x, dy = y - f.y, across = Math.abs(dx * f.s - dy * f.c), along = (dx * f.c + dy * f.s) / f.reach;
        // a rounded ridge: a knife edge here would snap the letters in two
        if (across < f.wide) z += f.tall * (1 - (across / f.wide) ** 2) ** 2 * Math.exp(-along * along);
      }
      height[j * gw + i] = z;
    }
    const px = new Uint8Array(gw * gh * 4);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const at = (a: number, b: number) => height[Math.min(gh - 1, Math.max(0, b)) * gw + Math.min(gw - 1, Math.max(0, a))];
      const sx = (at(i + 1, j) - at(i - 1, j)) / (2 * cell), sy = (at(i, j + 1) - at(i, j - 1)) / ((2 * H) / gh);
      px.set([128 + Math.max(-1, Math.min(1, sx * 2.4)) * 127, 128 + Math.max(-1, Math.min(1, sy * 2.4)) * 127, 128, 255], (j * gw + i) * 4);
    }
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, relief);
    for (const [k, v] of [[gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE], [gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE], [gl!.TEXTURE_MIN_FILTER, gl!.LINEAR]]) gl!.texParameteri(gl!.TEXTURE_2D, k, v);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gw, gh, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, px);
    gl!.activeTexture(gl!.TEXTURE0);
    const bend = W < 768 ? 1.2 : 7; // how far a fold drags the ink, in px
    gl!.uniform2f(u.bendBy, bend / W, bend / H);
  }

  function resize(w: number, h: number) {
    W = w; H = h;
    const k = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * k; canvas.height = H * k;
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(u.res, W, H);
    crumple();
    const rise = Math.min(H * 0.36, W * 0.55), dx = W, dy = -rise;
    y0 = H * 0.8; // starts low, so the headline has the sheet above it
    len = Math.hypot(dx, dy); ex = dx / len; ey = dy / len; nx = -ey; ny = ex;
    margin = Math.max(W, H) * 0.45; far = Math.hypot(W, H);
    cols = Math.ceil((len + margin * 2) / 4) + 1;
    const a = noise(150, 15, cols), b = noise(41, 7, cols), c = noise(13, 3.2, cols), d = noise(4, 1.4, cols);
    jag = Float32Array.from({ length: cols }, (_, i) => a(i) + b(i) + c(i) + d(i));
    const f1 = noise(70, 7, cols), f2 = noise(18, 4, cols), f3 = noise(90, 3, cols), f4 = noise(14, 2, cols);
    fibre = [
      Float32Array.from({ length: cols }, (_, i) => Math.max(2, 10 + f1(i) + f2(i))),
      Float32Array.from({ length: cols }, (_, i) => Math.max(1, 3.5 + f3(i) + f4(i))),
    ];
    hair = Float32Array.from({ length: cols * 2 }, () => (Math.random() < 0.22 ? 3 + Math.random() * Math.random() * 14 : 0));
    verts = [0, 1].map(() => new Float32Array(cols * ROWS.length * 7));
    const idx: number[] = [], n = ROWS.length;
    for (let i = 0; i < cols - 1; i++) for (let j = 0; j < n - 1; j++) {
      const q = i * n + j;
      idx.push(q, q + n, q + 1, q + 1, q + n, q + n + 1);
    }
    count = idx.length;
    gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, index);
    gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl!.STATIC_DRAW);
  }

  // where a point of the sheet is now. side -1 = top flap, +1 = bottom flap.
  function bend(s: number, v: number, d: number, side: number, tip: number, fall: number, time: number) {
    const behind = Math.max(0, tip - Math.max(0, s));
    const open = Math.min(150, behind * (behind / (behind + 150)) * (side < 0 ? 0.17 : 0.12));
    const flutter = Math.sin(time * 5 + s * 0.012) * Math.min(5, behind * 0.02) * (1 - fall);
    const curl = Math.min(95, behind * 0.2) * (1 + fall * 1.2);
    const lip = Math.exp(-d / 85);
    const z = curl * lip + flutter;
    let x = ex * s + nx * (v + side * (open + z * 0.45));
    let y = y0 + ey * s + ny * (v + side * (open + z * 0.45));
    // curled paper comes toward the viewer
    const persp = 1 + (z + open * 0.15) / 1500;
    x = W / 2 + (x - W / 2) * persp; y = H / 2 + (y - H / 2) * persp;
    if (fall > 0) {
      const g = fall * fall;
      const px = side < 0 ? W * 0.9 : W * 0.15, py = side < 0 ? 0 : H;
      const a = side < 0 ? -0.22 * g : 0.38 * g, cs = Math.cos(a), sn = Math.sin(a);
      const rx = x - px, ry = y - py;
      x = px + rx * cs - ry * sn + (side < 0 ? -W * 0.12 : W * 0.06) * g;
      y = py + rx * sn + ry * cs + side * H * 1.25 * g;
    }
    const rolled = Math.min(1, curl / 60);
    let shade = 1 - 0.38 * rolled * Math.exp(-d / 22) + 0.11 * rolled * Math.exp(-(((d - 62) / 30) ** 2)) - 0.1 * rolled * Math.exp(-(((d - 140) / 55) ** 2));
    // stress ripples radiating from the point of the tear
    const r = Math.hypot(s - tip, d);
    if (r < 220 && fall === 0) shade += Math.sin(Math.atan2(d, s - tip + 40) * 11) * 0.045 * (1 - r / 220) * Math.min(1, r / 30);
    return [x, y, shade, open + z] as const;
  }

  function draw(progress: number, fall: number, time: number, dt: number) {
    const tip = progress * len;
    const n = ROWS.length;
    const hairs: number[] = [];
    [-1, 1].forEach((side, h) => {
      const out = verts[h];
      let o = 0;
      for (let i = 0; i < cols; i++) {
        const s = -margin + i * 4, j0 = jag[i];
        for (let j = 0; j < n; j++) {
          const d = j === n - 1 ? far : ROWS[j];
          const v = j0 + side * (d - 0.6); // the two halves overlap a hair, so no seam shows
          const torn = Math.min(1, Math.max(0, (tip - s) / 45));
          const [x, y, shade] = bend(s, v, d, side, tip, fall, time);
          out[o++] = x; out[o++] = y;
          out[o++] = (ex * s + nx * v) / W; out[o++] = (y0 + ey * s + ny * v) / H;
          // ahead of the tear the sheet is still whole: no ragged edge, no fibres
          out[o++] = d + (1 - torn) * 6; out[o++] = fibre[h][i] * torn - (1 - torn) * 12; out[o++] = shade;
        }
        const long = hair[i * 2 + h];
        if (long && s < tip - 8) {
          const a = bend(s, j0, 0, side, tip, fall, time), b = bend(s + (i % 5) - 2, j0 - side * long * 0.7, 0, side, tip, fall, time);
          hairs.push(a[0], a[1], 0, 0, 0, 0, 1, b[0], b[1], 0, 0, 0, 0, 1);
        }
      }
    });

    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
    // soft shadow cast on whatever is underneath
    gl!.uniform1i(u.mode, 1);
    const lift = Math.min(1, progress * 2.4);
    verts.forEach((v) => {
      gl!.bufferData(gl!.ARRAY_BUFFER, v, gl!.DYNAMIC_DRAW); pointers();
      for (const [off, alpha] of [[5, 0.16], [13, 0.12], [24, 0.09], [38, 0.05]]) {
        gl!.uniform2f(u.off, off * 0.45 * lift, off * lift); gl!.uniform1f(u.alpha, alpha * lift);
        gl!.drawElements(gl!.TRIANGLES, count, gl!.UNSIGNED_SHORT, 0);
      }
    });
    gl!.uniform2f(u.off, 0, 0);
    gl!.uniform1i(u.mode, 0);
    verts.forEach((v) => {
      gl!.bufferData(gl!.ARRAY_BUFFER, v, gl!.DYNAMIC_DRAW); pointers();
      gl!.drawElements(gl!.TRIANGLES, count, gl!.UNSIGNED_SHORT, 0);
    });
    gl!.uniform1i(u.mode, 2); gl!.uniform1f(u.alpha, 0.85);
    if (hairs.length) {
      gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(hairs), gl!.DYNAMIC_DRAW); pointers();
      gl!.drawArrays(gl!.LINES, 0, hairs.length / 7);
    }
    // flecks of paper shaken loose
    for (let i = flecks.length - 1; i >= 0; i--) {
      const f = flecks[i];
      f.life -= dt; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.life <= 0) { flecks.splice(i, 1); continue; }
      gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array([f.x, f.y, 0, 0, 0, 0, 1]), gl!.DYNAMIC_DRAW); pointers();
      gl!.uniform1f(u.size, f.size); gl!.uniform1f(u.alpha, Math.min(1, f.life * 2));
      gl!.drawArrays(gl!.POINTS, 0, 1);
    }
  }

  function pointers() {
    ([["p", 2, 0], ["uv", 2, 8], ["m", 3, 16]] as const).forEach(([name, size, at]) =>
      gl!.vertexAttribPointer(gl!.getAttribLocation(prog, name), size, gl!.FLOAT, false, 28, at));
  }

  return {
    resize,
    draw,
    print(art: HTMLCanvasElement) { gl.bindTexture(gl.TEXTURE_2D, texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art); },
    spray(progress: number, amount: number) {
      const tip = progress * len;
      for (let i = 0; i < amount && flecks.length < 90; i++) flecks.push({
        x: ex * tip, y: y0 + ey * tip,
        vx: (Math.random() - 0.65) * 240, vy: (Math.random() - 0.8) * 220,
        life: 0.4 + Math.random() * 0.7, size: (1 + Math.random() * 3) * Math.min(devicePixelRatio || 1, 2),
      });
    },
    tipAt: (progress: number) => ({ x: ex * progress * len, y: y0 + ey * progress * len }),
    along: () => ({ x: ex, y: ey }),
    destroy() { flecks.length = 0; gl.deleteTexture(texture); gl.deleteTexture(relief); gl.deleteBuffer(buffer); gl.deleteBuffer(index); gl.deleteProgram(prog); },
  };
}

// Synthesised paper rip: crackling filtered noise whose loudness follows the speed of the hand.
export function createRip() {
  let ctx: AudioContext | null = null, gain: GainNode, filter: BiquadFilterNode;
  let muted = false; // sound starts on for every visit; a mute lasts only until the page is reloaded
  return {
    muted: () => muted,
    mute(next: boolean) {
      muted = next;
      if (ctx && next) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    },
    arm() {
      if (ctx) { ctx.resume(); return; }
      try {
        ctx = new AudioContext();
        const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
        let grain = 0;
        for (let i = 0; i < d.length; i++) {
          if (Math.random() < 0.004) grain = 0.4 + Math.random() * 0.6;
          grain *= 0.992;
          d[i] = (Math.random() * 2 - 1) * (0.12 + grain);
        }
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
        filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.Q.value = 0.7;
        gain = ctx.createGain(); gain.gain.value = 0;
        src.connect(filter).connect(gain).connect(ctx.destination); src.start();
      } catch { ctx = null; }
    },
    set(speed: number) {
      if (!ctx) return;
      gain.gain.setTargetAtTime(muted ? 0 : Math.min(0.22, speed * 0.2), ctx.currentTime, 0.02);
      filter.frequency.setTargetAtTime(1800 + Math.min(1, speed) * 2600, ctx.currentTime, 0.03);
    },
    on: () => ctx?.state === "running",
    hush() { if (ctx) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.15); },
  };
}

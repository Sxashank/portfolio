// Dots that re-form into whatever a shape function draws. Each shape paints on a
// 1000 x 1000 canvas in two colours: black = plain dots, red = highlighted dots.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#000', HOT = '#f00';
export const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
const box = (g, x, y, w, h, c = INK, r = 14) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (g, x, y, r, c = INK) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const line = (g, pts, w, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); };
const cut = (g, fn) => { g.globalCompositeOperation = 'destination-out'; fn(); g.globalCompositeOperation = 'source-over'; };
const note = (g, x, y, s, a, c) => {
  g.save(); g.translate(x, y); g.rotate(a);
  cut(g, () => box(g, -s * 1.1, -s * .76, s * 2.2, s * 1.52));
  box(g, -s, -s * .66, s * 2, s * 1.32, c);
  cut(g, () => [1.4, 1.4, .8].forEach((w, i) => box(g, -s * .72, -s * .4 + i * s * .3, s * w, s * .13)));
  g.restore();
};

export const SHAPES = {
  flame: { move: 'rise', draw(g) {
    const f = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 250 * s, y + 230 * s, x + 330 * s, y + 420 * s, x + 270 * s, y + 620 * s); g.bezierCurveTo(x + 210 * s, y + 800 * s, x - 210 * s, y + 800 * s, x - 270 * s, y + 620 * s); g.bezierCurveTo(x - 320 * s, y + 470 * s, x - 200 * s, y + 400 * s, x - 150 * s, y + 250 * s); g.bezierCurveTo(x - 110 * s, y + 330 * s, x - 70 * s, y + 350 * s, x - 50 * s, y + 360 * s); g.bezierCurveTo(x - 60 * s, y + 220 * s, x - 40 * s, y + 100 * s, x, y); g.fill(); };
    f(500, 20, 1.12, HOT); cut(g, () => f(505, 330, .68, INK)); f(505, 420, .5, INK);
    for (let i = 0; i < 10; i++) { const x = 40 + i * 102; if (Math.abs(x - 500) < 90) continue; g.fillStyle = INK; g.beginPath(); g.moveTo(x, 760 + (i % 3) * 30); g.lineTo(x + 44, 960); g.lineTo(x - 44, 960); g.fill(); }
  } },
  notes: { move: 'drift', draw(g) {
    const P = [[170, 190], [480, 110], [820, 200], [130, 520], [880, 560], [230, 850], [560, 890], [830, 850]];
    P.forEach((p, i) => { line(g, [p, [500, 500]], 8); line(g, [p, P[(i + 1) % 8]], 6); });
    P.forEach((p, i) => note(g, ...p, 92, (rnd(i) - .5) * .4));
    note(g, 420, 450, 155, -.13, HOT); note(g, 590, 575, 155, .1, HOT);
  } },
  packets: { move: 'flow', draw(g) {
    for (let r = 0; r < 8; r++) for (let x = rnd(r) * 60; x < 950;) {
      const w = 50 + rnd(r * 31 + x) * 170, bad = rnd(r * 7 + x) > .87;
      box(g, x, 90 + r * 110, Math.min(w, 990 - x), 48, bad ? HOT : INK, 8); x += w + 45 + rnd(x) * 80;
    }
  } },
  voice: { move: 'wave', draw(g) {
    for (let i = 0; i < 34; i++) {
      const h = (Math.abs(Math.sin(i * .6) * Math.sin(i * .23 + 1)) * .85 + .07) * 860;
      box(g, 12 + i * 29, 500 - h / 2, 18, h, i % 14 < 6 ? HOT : INK, 9);
    }
  } },
  vault: { move: 'drift', draw(g) {
    box(g, 60, 40, 560, 800); cut(g, () => box(g, 82, 62, 516, 756));
    cut(g, () => box(g, 150, 110, 620, 860)); box(g, 180, 140, 560, 800);
    cut(g, () => { [430, 380, 430, 300, 230, 230].forEach((w, i) => box(g, 240, 220 + i * 105, w, 46)); box(g, 500, 500, 440, 480, INK, 40); });
    g.strokeStyle = HOT; g.lineWidth = 56; g.lineCap = 'butt'; g.beginPath(); g.moveTo(628, 740); g.lineTo(628, 660); g.arc(720, 660, 92, Math.PI, 0); g.lineTo(812, 740); g.stroke();
    box(g, 550, 720, 340, 240, HOT, 30); cut(g, () => { disc(g, 720, 815, 38); box(g, 702, 820, 36, 84); });
  } },
  city: { move: 'drift', draw(g) {
    [170, 390, 610, 830].forEach(y => line(g, [[30, y + 60], [970, y - 60]], 18));
    [150, 400, 660, 880].forEach(x => line(g, [[x - 50, 60], [x + 50, 950]], 18));
    const pin = (r, tip) => { g.beginPath(); g.arc(520, 370, r, Math.PI * .87, Math.PI * .13); g.lineTo(520, tip); g.closePath(); g.fill(); };
    cut(g, () => pin(275, 900)); g.fillStyle = HOT; pin(235, 830); cut(g, () => disc(g, 520, 370, 95));
  } },
  rickshaw: { move: 'drift', draw(g) {
    // side view of an auto: canvas hood, open cabin, sloped nose, small front wheel
    g.fillStyle = INK; g.beginPath(); g.moveTo(90, 430); g.quadraticCurveTo(100, 170, 300, 160); g.lineTo(610, 160); g.quadraticCurveTo(670, 165, 700, 220); g.lineTo(640, 235); g.lineTo(330, 235); g.lineTo(330, 430); g.closePath(); g.fill();
    line(g, [[675, 215], [790, 480]], 26);
    g.fillStyle = HOT; g.beginPath(); g.moveTo(90, 450); g.lineTo(350, 450); g.lineTo(350, 640); g.lineTo(610, 640); g.lineTo(640, 480); g.lineTo(800, 480); g.quadraticCurveTo(890, 560, 900, 690); g.lineTo(760, 740); g.lineTo(90, 740); g.closePath(); g.fill();
    line(g, [[590, 420], [690, 400]], 24); box(g, 390, 540, 170, 60);
    cut(g, () => { disc(g, 230, 760, 122); disc(g, 810, 785, 98); });
    [[230, 760, 76], [810, 785, 54]].forEach(([x, y, r]) => { g.strokeStyle = INK; g.lineWidth = 40; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); });
    line(g, [[40, 872], [960, 872]], 16);
  } },
  shield: { move: 'drift', draw(g) {
    g.fillStyle = INK; g.beginPath(); g.moveTo(500, 60); g.quadraticCurveTo(680, 180, 870, 180); g.quadraticCurveTo(890, 700, 500, 940); g.quadraticCurveTo(110, 700, 130, 180); g.quadraticCurveTo(320, 180, 500, 60); g.fill();
    const holes = [[360, 360, 62], [640, 430, 76], [440, 630, 68]];
    cut(g, () => holes.forEach(h => disc(g, ...h))); holes.forEach(([x, y, r]) => disc(g, x, y, r * .5, HOT));
  } },
};

// Evenly spread points on a shape, with a little depth, for the 3D version: [x, y, z, highlighted]
export function sample(name, N, k) {
  const c = document.createElement('canvas'); c.width = c.height = 1000; const q = c.getContext('2d', { willReadFrequently: true }); SHAPES[name].draw(q);
  const d = q.getImageData(0, 0, 1000, 1000).data, found = []; for (let y = 2; y < 1000; y += 4) for (let x = 2; x < 1000; x += 4) { const i = (y * 1000 + x) * 4; if (d[i + 3] > 128) found.push([x, y, d[i] > 128]); }
  for (let i = found.length - 1; i > 0; i--) { const j = Math.floor(rnd(i * 1.7 + k) * (i + 1)); [found[i], found[j]] = [found[j], found[i]]; }
  let gap = Math.sqrt(found.length * 16 / N) * 1.02, out = [];
  for (let pass = 0; pass < 14 && out.length < N; pass++, gap *= .93) { out = []; const cells = new Map(), key = (a, b) => a * 4096 + b; for (const [x, y, h] of found) { const a = Math.floor(x / gap), b = Math.floor(y / gap); let ok = true; for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2 && ok; j++) for (const o of cells.get(key(a + i, b + j)) || []) if ((o[0] - x) ** 2 + (o[1] - y) ** 2 < gap * gap) { ok = false; break; } if (!ok) continue; const l = cells.get(key(a, b)); l ? l.push([x, y]) : cells.set(key(a, b), [[x, y]]); out.push([x / 1000 - .5, y / 1000 - .5, (rnd(out.length + k * 7) - .5) * .05, h]); if (out.length === N) break; } }
  for (let i = 0; out.length < N; i++) out.push([...out[i].slice(0, 2), out[i][2] - .04, out[i][3]]);
  out.sort((a, b) => a[0] - b[0]); out.r = gap / 1000 * .74; return out;
}

export function particles(canvas, names, { ink, hot, place }) {
  const N = innerWidth < 760 ? 2800 : 5600, g = canvas.getContext('2d');
  const sets = names.map((name, k) => {
    const c = document.createElement('canvas'); c.width = c.height = 1000;
    const q = c.getContext('2d', { willReadFrequently: true }); SHAPES[name].draw(q);
    const d = q.getImageData(0, 0, 1000, 1000).data, found = [];
    for (let y = 0; y < 1000; y += 4) for (let x = 0; x < 1000; x += 4) { const i = (y * 1000 + x) * 4; if (d[i + 3] > 128) found.push([x / 1000 - .5, y / 1000 - .5, d[i] > 128]); }
    return Array.from({ length: N }, (_, i) => { const p = found[Math.floor(rnd(i * 3.7 + k * 11 + .3) * found.length)]; return [p[0] + (rnd(i + .1) - .5) * .004, p[1] + (rnd(i + .7) - .5) * .004, p[2]]; });
  });
  const P = Array.from({ length: N }, (_, i) => ({ x: rnd(i + .2) * innerWidth, y: rnd(i + .5) * innerHeight, vx: 0, vy: 0, r: rnd(i + .9) }));
  let W = 1, H = 1, on = false, mx = -9e3, my = -9e3, pos = 0;
  function frame(ms) {
    const t = calm ? 0 : ms / 1000, a = Math.max(0, Math.min(sets.length - 1, Math.floor(pos))), b = Math.min(a + 1, sets.length - 1);
    let f = Math.min(1, Math.max(0, pos - a)); f = f * f * (3 - 2 * f);
    const near = f < .5 ? a : b, move = SHAPES[names[near]].move, swirl = Math.sin(f * Math.PI), { x: cx, y: cy, s } = place(W, H), dot = Math.max(1.7, s / 210), hots = [];
    g.clearRect(0, 0, W, H); g.fillStyle = ink;
    for (let i = 0; i < N; i++) {
      const p = P[i], A = sets[a][i], B = sets[b][i];
      let x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f, wrap = false;
      if (move === 'flow' && swirl < .5) { const v = (x + .5 + t * .09 * (1 + Math.floor((y + .441) / .11) % 3)) % 1; wrap = v < .03; x = v - .5; }
      if (move === 'wave') y *= .62 + .38 * Math.sin(t * 3.4 + Math.floor((x + .5) * 34) * .9);
      if (move === 'drift') { x += Math.sin(t * .9 + y * 6) * .006; y += Math.cos(t * .8 + x * 6) * .008; }
      if (move === 'rise' && y < .34) { const k = (.34 - y) * .11; x += Math.sin(t * 3.2 + y * 9) * k; y += Math.sin(t * 5 + x * 14) * k * .5; }
      x = cx + (x + Math.cos(p.r * 40) * swirl * .22) * s; y = cy + (y + Math.sin(p.r * 53) * swirl * .22) * s;
      if (calm || wrap && p.x > x + s * .5) { p.x = x; p.y = y; p.vx = p.vy = 0; }
      const dx = p.x - mx, dy = p.y - my, q = dx * dx + dy * dy;
      if (q < 9000) { const k = (1 - q / 9000) * 4 / Math.sqrt(q + 1); p.vx += dx * k; p.vy += dy * k; }
      p.vx = (p.vx + (x - p.x) * .06) * .78; p.vy = (p.vy + (y - p.y) * .06) * .78; p.x += p.vx; p.y += p.vy;
      if ((near === a ? A : B)[2]) hots.push(p); else g.fillRect(p.x, p.y, dot, dot);
    }
    g.fillStyle = hot; for (const p of hots) g.fillRect(p.x, p.y, dot, dot);
    if (on && !calm) requestAnimationFrame(frame);
  }
  const size = () => { const d = Math.min(devicePixelRatio, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); if (calm) frame(0); };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(frame); }).observe(canvas);
  new ResizeObserver(size).observe(canvas);
  addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  return { go(v) { pos = v; if (calm) frame(0); } };
}

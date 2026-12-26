// Pictures the 3D balls form. Each paints a 1000 x 1000 canvas in up to three colours:
// black = plain, red = highlight, blue = third colour. `z` gives the picture relief.
const INK = '#000', HOT = '#f00', ALT = '#00f';
export const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
const box = (g, x, y, w, h, c = INK, r = 14) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (g, x, y, r, c = INK) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const line = (g, pts, w, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); };
const cut = (g, fn) => { g.globalCompositeOperation = 'destination-out'; fn(); g.globalCompositeOperation = 'source-over'; };
export const SHAPES = {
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
};

// Evenly spread points on a shape: [x, y, z, colour]
export function sample(name, N, k) {
  const c = document.createElement('canvas'); c.width = c.height = 1000; const q = c.getContext('2d', { willReadFrequently: true }); SHAPES[name].draw(q);
  const d = q.getImageData(0, 0, 1000, 1000).data, found = []; for (let y = 2; y < 1000; y += 4) for (let x = 2; x < 1000; x += 4) { const i = (y * 1000 + x) * 4; if (d[i + 3] > 128) found.push([x, y, d[i] > 128 ? 1 : d[i + 2] > 128 ? 2 : 0]); }
  for (let i = found.length - 1; i > 0; i--) { const j = Math.floor(rnd(i * 1.7 + k) * (i + 1)); [found[i], found[j]] = [found[j], found[i]]; }
  let gap = Math.sqrt(found.length * 16 / N) * 1.02, out = [];
  for (let pass = 0; pass < 14 && out.length < N; pass++, gap *= .93) { out = []; const cells = new Map(), key = (a, b) => a * 4096 + b; for (const [x, y, h] of found) { const a = Math.floor(x / gap), b = Math.floor(y / gap); let ok = true; for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2 && ok; j++) for (const o of cells.get(key(a + i, b + j)) || []) if ((o[0] - x) ** 2 + (o[1] - y) ** 2 < gap * gap) { ok = false; break; } if (!ok) continue; const l = cells.get(key(a, b)); l ? l.push([x, y]) : cells.set(key(a, b), [[x, y]]); out.push([x / 1000 - .5, y / 1000 - .5, (rnd(out.length + k * 7) - .5) * (SHAPES[name].z ? .015 : .05) + (SHAPES[name].z?.(x / 1000, y / 1000, h) || 0), h]); if (out.length === N) break; } }
  for (let i = 0; out.length < N; i++) out.push([...out[i].slice(0, 2), out[i][2] - .04, out[i][3]]);
  out.sort((a, b) => a[0] - b[0]); out.r = gap / 1000 * .74; return out;
}


// The island: terrain, trees, and one build for each part of the portfolio.
import { LAYER as L } from './textures.js';
export const W = 112, D = 112, H = 44, SEA = 8, G = 10, CH = 16;
const all = n => [L[n], L[n], L[n]];
// top, side, bottom layers; "see" marks blocks you can see through
export const BLOCKS = [null,
  { n: 'Grass', f: [L.grass_top, L.grass_side, L.dirt] }, { n: 'Dirt', f: all('dirt') }, { n: 'Stone', f: all('stone') }, { n: 'Cobblestone', f: all('cobble') }, { n: 'Snow', f: [L.snow, L.snow_side, L.stone] },
  { n: 'Sand', f: all('sand') }, { n: 'Log', f: [L.log_top, L.log, L.log_top] }, { n: 'Leaves', f: all('leaves'), see: 1 }, { n: 'Pine', f: all('pine'), see: 1 }, { n: 'Planks', f: all('planks') },
  { n: 'Bricks', f: all('bricks') }, { n: 'Gravel', f: all('gravel') }, { n: 'Gold', f: all('gold') }, { n: 'Iron', f: all('iron') }, { n: 'Diamond ore', f: all('diamond_ore') },
  { n: 'Coal ore', f: all('coal_ore') }, { n: 'Obsidian', f: all('obsidian') }, { n: 'Lava', f: all('lava') }, { n: 'Lamp', f: all('lamp') }, { n: 'Books', f: [L.planks, L.books, L.planks] },
  { n: 'Red wool', f: all('red') }, { n: 'White wool', f: all('white') }, { n: 'Quartz', f: all('quartz') }, { n: 'Lapis', f: all('lapis') }, { n: 'Glass', f: all('glass'), see: 1 },
  { n: 'Burnt log', f: [L.log_top, L.char, L.log_top] }, { n: 'Ash', f: [L.ash, L.dirt, L.dirt] }, { n: 'Asphalt', f: all('road') }, { n: 'Note block', f: all('note') }, { n: 'Packed snow', f: all('snow') }];
export const B = Object.fromEntries(['', 'grass', 'dirt', 'stone', 'cobble', 'snow', 'sand', 'log', 'leaves', 'pine', 'planks', 'bricks', 'gravel', 'gold', 'iron', 'diamond', 'coal', 'obsidian', 'lava', 'lamp', 'books', 'red', 'white', 'quartz', 'lapis', 'glass', 'char', 'ash', 'road', 'note', 'pack'].map((n, i) => [n, i]));

const data = new Uint8Array(W * D * H), at = (x, y, z) => (y * D + z) * W + x;
export const get = (x, y, z) => x < 0 || z < 0 || y < 0 || x >= W || z >= D || y >= H ? 0 : data[at(x, y, z)];
export const set = (x, y, z, id) => { if (x >= 0 && z >= 0 && y >= 0 && x < W && z < D && y < H) data[at(x, y, z)] = id; };
const box = (x0, y0, z0, x1, y1, z1, id) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, y, z, id); };
const rnd = (x, z, s = 0) => { const n = Math.sin(x * 12.9898 + z * 78.233 + s * 37.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, z, q, s) => { const a = x / q, b = z / q, i = Math.floor(a), j = Math.floor(b), w = t => t * t * (3 - 2 * t), u = w(a - i), v = w(b - j); return (rnd(i, j, s) * (1 - u) + rnd(i + 1, j, s) * u) * (1 - v) + (rnd(i, j + 1, s) * (1 - u) + rnd(i + 1, j + 1, s) * u) * v; };
export const ground = (x, z) => { for (let y = H - 1; y > 0; y--) { const b = get(x, y, z); if (b && !BLOCKS[b].see && b !== B.log) return y; } return 0; };

// Flat ground: x, z, half width, half depth
const PLOTS = [[92, 37, 7, 6], [56, 70, 27, 3], [56, 44, 29, 17], [97, 64, 10, 17], [17, 42, 9, 9], [17, 68, 10, 8], [94, 92, 9, 7], [74, 92, 7, 7], [38, 92, 7, 7], [56, 94, 9, 10]];
export const PLOT = { rewind: [92, 36], fireline: [74, 36], meenmora: [38, 36], meeting: [56, 36], ids: [38, 52], vault: [56, 52], civic: [74, 52] };

const FONT = { S: '11111100001000011111000010000111111', H: '10001100011000111111100011000110001', A: '01110100011000111111100011000110001', N: '10001110011010110101100111000110001', K: '10001100101010011000101001001010001' };
function terrain() {
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const rim = Math.min(x, z + 4, W - 1 - x, D - 1 - z) + noise(x, z, 9, 3) * 5;
    let h = G + (noise(x, z, 14, 1) - .35) * 5;
    const m = Math.max(0, 27 - z) / 27; h += m * (15 + noise(x, z, 11, 2) * 24 + noise(x, z, 5, 5) * 5) * (.6 + .4 * Math.sin(x * .09 + 1));
    let flat = 0; for (const [a, b, w, d] of PLOTS) flat = Math.max(flat, 1 - Math.min(1, Math.max(0, Math.abs(x - a) - w, Math.abs(z - b) - d) / 6));
    flat = flat * flat * (3 - 2 * flat); h += (G - h) * flat;
    if (rim < 9) h -= (9 - rim) * (h - 4) / 9;
    h = Math.max(3, Math.min(H - 6, Math.round(h)));
    const cold = h > 21 + noise(x, z, 6, 7) * 5, beach = h <= SEA + 1;
    for (let y = 0; y <= h; y++) set(x, y, z, y < h - 3 || m > .1 && h > 15 ? (rnd(x, z, y) > .985 ? B.coal : B.stone) : beach ? B.sand : y < h ? B.dirt : B.grass);
    if (cold) set(x, h, z, B.snow); else if (h > 15 && m > .1 && rnd(x, z, 4) > .45) set(x, h, z, B.grass);
  }
}
// keep trees out of the camera's way
const VIEWS = [[64, 86, 94, 112], [26, 50, 94, 112], [84, 106, 94, 112], [4, 32, 70, 94], [6, 30, 46, 60], [84, 108, 80, 92]];
const free = (x, z) => VIEWS.every(([a, b, c, d]) => x < a || x > b || z < c || z > d) && PLOTS.every(([a, b, w, d]) => Math.abs(x - a) > w + 2 || Math.abs(z - b) > d + 2);
function tree(x, z, h, leaf = B.leaves, trunk = B.log) {
  const y = ground(x, z) + 1; if (y <= SEA + 1) return;
  if (leaf === B.pine) { for (let i = 0; i < h + 2; i++) { const r = i < 2 ? 0 : Math.max(0, Math.round((h + 2 - i) * .42 - (i % 2) * .8)); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.abs(a) + Math.abs(b) <= r + (r > 1)) set(x + a, y + i, z + b, leaf); } set(x, y + h + 2, z, leaf); }
  else if (leaf) for (let j = h - 2; j <= h + 1; j++) { const r = j < h ? 2 : 1; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.abs(a) + Math.abs(b) < r * 2 || rnd(x + a, z + b, j) > .5) set(x + a, y + j, z + b, leaf); }
  for (let i = 0; i < h; i++) set(x, y + i, z, trunk);
}
const path = (x0, z0, x1, z1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)); for (let i = 0; i <= n; i++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const x = Math.round(x0 + (x1 - x0) * i / n) + a, z = Math.round(z0 + (z1 - z0) * i / n) + b, y = ground(x, z); if (y > SEA && get(x, y, z) === B.grass) set(x, y, z, rnd(x, z, 9) > .25 ? B.gravel : B.cobble); } };
const lampPost = (x, z) => { const y = ground(x, z) + 1; box(x, y, z, x, y + 2, z, B.log); set(x, y + 3, z, B.lamp); };

function builds() {
  const g = G + 1;
  { // Meenmora: a library
    const [x, z] = PLOT.meenmora; box(x - 5, G, z - 4, x + 5, G, z + 4, B.planks); box(x - 5, g, z - 4, x + 5, g + 4, z + 4, B.planks); box(x - 4, g, z - 3, x + 4, g + 4, z + 3, 0);
    for (const a of [-5, 5]) for (const b of [-4, 4]) box(x + a, g, z + b, x + a, g + 5, z + b, B.log);
    box(x - 4, g, z + 4, x - 2, g + 3, z + 4, B.books); box(x + 2, g, z + 4, x + 4, g + 3, z + 4, B.books); box(x - 1, g, z + 4, x + 1, g + 2, z + 4, 0); box(x - 4, g, z - 3, x + 4, g + 3, z - 3, B.books); set(x, g + 3, z + 4, B.lamp);
    for (let i = 0; i < 6; i++) box(x - 6 + i, g + 5 + i, z - 5, x + 6 - i, g + 5 + i, z + 5, i % 2 ? B.bricks : B.bricks); box(x - 3, g + 6, z + 5, x + 3, g + 6, z + 5, B.glass); set(x, g + 7, z + 5, B.lamp); set(x - 6, g, z + 6, B.books); set(x + 6, g, z + 6, B.lamp);
  }
  { // Meeting assistant: a sound wave on a stage
    const [x, z] = PLOT.meeting; box(x - 7, g, z - 3, x + 7, g, z + 3, B.planks); box(x - 7, g, z - 3, x + 7, g, z - 3, B.log);
    [2, 4, 7, 5, 9, 6, 8, 3, 5, 2].forEach((h, i) => { const X = x - 6 + i + (i > 4 ? 2 : 0) * 1; box(X, g + 1, z - 2, X, g + h, z - 1, i % 3 === 1 ? B.lamp : B.lapis); });
    set(x - 6, g + 1, z + 2, B.note); set(x + 6, g + 1, z + 2, B.note); set(x, g + 1, z + 2, B.note);
  }
  { // Fire Line: a lookout tower
    const [x, z] = PLOT.fireline; for (const a of [-3, 3]) for (const b of [-3, 3]) box(x + a, g, z + b, x + a, g + 8, z + b, B.log);
    for (const y of [g + 3, g + 6]) { box(x - 2, y, z - 3, x + 2, y, z - 3, B.planks); box(x - 2, y, z + 3, x + 2, y, z + 3, B.planks); box(x - 3, y, z - 2, x - 3, y, z + 2, B.planks); box(x + 3, y, z - 2, x + 3, y, z + 2, B.planks); }
    box(x - 4, g + 9, z - 4, x + 4, g + 9, z + 4, B.planks); box(x - 3, g + 10, z - 3, x + 3, g + 12, z + 3, B.planks); box(x - 2, g + 10, z - 2, x + 2, g + 12, z + 2, 0); box(x - 2, g + 11, z + 3, x + 2, g + 12, z + 3, B.glass); box(x - 3, g + 11, z - 2, x - 3, g + 12, z + 2, B.glass); box(x + 3, g + 11, z - 2, x + 3, g + 12, z + 2, B.glass); set(x, g + 12, z, B.lamp);
    box(x - 4, g + 13, z - 4, x + 4, g + 13, z + 4, B.red); box(x - 2, g + 14, z - 2, x + 2, g + 14, z + 2, B.red); set(x, g + 15, z, B.lamp); for (let i = 0; i < 9; i++) box(x - 4 + i, g + i, z + 4, x - 4 + i, g + i, z + 5, B.planks);
  }
  { // IDS: a watchtower with a beacon
    const [x, z] = PLOT.ids; box(x - 3, g, z - 3, x + 3, g + 9, z + 3, B.cobble); box(x - 2, g, z - 2, x + 2, g + 9, z + 2, 0); box(x - 4, g + 9, z - 4, x + 4, g + 9, z + 4, B.stone);
    for (let i = -4; i <= 4; i += 2) for (const e of [-4, 4]) { set(x + i, g + 10, z + e, B.stone); set(x + e, g + 10, z + i, B.stone); }
    box(x - 1, g, z + 3, x + 1, g + 2, z + 3, 0); for (const y of [g + 5]) { box(x - 1, y, z + 3, x + 1, y + 1, z + 3, B.glass); } box(x - 1, g + 10, z - 1, x + 1, g + 10, z + 1, B.iron); set(x, g + 11, z, B.lamp); set(x - 3, g + 3, z + 4, B.red); set(x + 3, g + 3, z + 4, B.red);
  }
  { // SecureVault: iron, obsidian and a round gold door
    const [x, z] = PLOT.vault; box(x - 5, g, z - 4, x + 5, g + 7, z + 3, B.obsidian); box(x - 4, g + 1, z + 4, x + 4, g + 6, z + 4, B.iron); box(x - 5, g, z + 4, x + 5, g, z + 4, B.obsidian);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 4) set(x + a, g + 3 + b, z + 5, B.gold); set(x, g + 3, z + 6, B.iron); set(x - 1, g + 3, z + 6, B.iron); set(x + 1, g + 3, z + 6, B.iron); set(x, g + 4, z + 6, B.iron); set(x, g + 2, z + 6, B.iron);
    for (const a of [-5, 5]) set(x + a, g + 7, z + 4, B.lamp);
  }
  { // CivicLens: a road with one pothole, a street lamp and a house
    const [x, z] = PLOT.civic; box(x - 8, G, z + 1, x + 7, G, z + 4, B.road); for (let i = -7; i < 7; i += 4) box(x + i, G, z + 2, x + i + 1, G, z + 2, B.white); box(x - 1, G, z + 2, x + 1, G, z + 3, 0); box(x - 1, G - 1, z + 2, x + 1, G - 1, z + 3, B.gravel); set(x, G, z + 3, B.gravel);
    set(x - 3, g, z + 3, B.red); set(x + 3, g, z + 2, B.red); box(x - 4, g, z - 4, x + 2, g + 3, z - 1, B.bricks); box(x - 3, g, z - 3, x + 1, g + 3, z - 2, 0); box(x - 5, g + 4, z - 5, x + 3, g + 4, z, B.planks); box(x - 3, g + 5, z - 4, x + 1, g + 5, z - 1, B.planks); set(x - 3, g + 1, z - 1, B.glass); set(x + 1, g + 1, z - 1, B.glass); box(x - 1, g, z - 1, x - 1, g + 1, z - 1, 0); set(x - 1, g + 2, z - 1, B.lamp); box(x + 5, g, z, x + 5, g + 4, z, B.iron); set(x + 5, g + 5, z, B.lamp);
  }
  { // Rewind: a flight recorder, with the drop in lava and the head above it
    const [x, z] = PLOT.rewind; for (const a of [-4, 4]) box(x + a, g, z - 1, x + a, g, z + 1, B.iron); box(x - 6, g + 1, z - 2, x + 6, g + 8, z + 1, B.red); box(x - 5, g + 2, z + 2, x + 5, g + 7, z + 2, B.obsidian); box(x - 6, g + 1, z + 2, x + 6, g + 1, z + 2, B.red); box(x - 6, g + 8, z + 2, x + 6, g + 8, z + 2, B.red); for (const a of [-6, 6]) box(x + a, g + 2, z + 2, x + a, g + 7, z + 2, B.red);
    box(x - 4, g + 5, z + 2, x - 2, g + 5, z + 2, B.quartz); box(x - 1, g + 6, z + 2, x, g + 6, z + 2, B.quartz); box(x + 1, g + 3, z + 2, x + 1, g + 6, z + 2, B.lava); box(x + 2, g + 3, z + 2, x + 4, g + 3, z + 2, B.quartz); set(x + 1, g + 9, z + 2, B.gold); set(x + 1, g + 10, z + 2, B.lamp); for (const a of [-5, 5]) set(x + a, g + 9, z, B.lamp);
  }
  { // Resume: a small hall of books
    const x = 17, z = 40; box(x - 6, G, z - 5, x + 6, G, z + 5, B.quartz); for (const a of [-6, -2, 2, 6]) { box(x + a, g, z - 5, x + a, g + 6, z - 5, B.quartz); if (Math.abs(a) > 3) box(x + a, g, z + 5, x + a, g + 6, z + 5, B.quartz); }
    box(x - 5, g, z - 5, x - 3, g + 4, z - 5, B.books); box(x + 3, g, z - 5, x + 5, g + 4, z - 5, B.books); box(x - 1, g, z - 5, x + 1, g + 4, z - 5, B.books); box(x - 7, g + 7, z - 6, x + 7, g + 7, z + 6, B.quartz); for (let i = 1; i < 4; i++) box(x - 7 + i * 2, g + 7 + i, z - 6, x + 7 - i * 2, g + 7 + i, z + 6, i === 3 ? B.gold : B.quartz); set(x - 4, g + 6, z, B.lamp); set(x + 4, g + 6, z, B.lamp); box(x - 1, g, z - 1, x + 1, g, z + 1, B.lapis);
  }
  { // About: the wall the photos hang on
    const x = 17, z = 65; box(x - 10, g, z, x + 10, g + 7, z, B.planks); box(x - 10, g, z - 1, x + 10, g + 6, z - 1, B.planks); for (const a of [-10, 10]) box(x + a, g, z, x + a, g + 8, z + 1, B.log); box(x - 10, g + 8, z - 1, x + 10, g + 8, z + 1, B.bricks); set(x - 5, g + 7, z + 1, B.lamp); set(x + 5, g + 7, z + 1, B.lamp); box(x - 8, G, z + 2, x + 8, G, z + 5, B.planks);
  }
  { // Blog: a notice board
    const x = 94, z = 90; box(x - 6, g, z, x + 6, g + 6, z, B.books); for (const a of [-7, 7]) { box(x + a, g, z, x + a, g + 7, z, B.log); set(x + a, g + 8, z, B.lamp); } box(x - 7, g + 7, z, x + 7, g + 7, z, B.log); box(x - 5, g + 1, z + 1, x + 5, g + 5, z + 1, B.white);
  }
  { // Contact: a portal
    const x = 74, z = 90; box(x - 3, g, z, x + 3, g + 8, z, B.obsidian); box(x - 2, g + 1, z, x + 2, g + 7, z, 0); box(x - 4, G, z - 2, x + 4, G, z + 3, B.obsidian); set(x - 4, g, z + 3, B.lamp); set(x + 4, g, z + 3, B.lamp);
  }
  // Research: two forests on fire, split by a gravel break
  for (const [cx, hurt] of [[92, .75], [102, .25]]) for (let z = 50; z <= 78; z++) for (let x = cx - 4; x <= cx + 4; x++) if (rnd(x, z, 11) < hurt) set(x, G, z, B.ash);
  box(96, G, 48, 98, G, 80, B.gravel);
  for (const [cx, hurt] of [[92, .7], [102, .25]]) for (let z = 51; z <= 77; z += 4) for (let i = -1; i <= 1; i++) { const x = cx + i * 3 + (z % 8 ? 1 : 0); if (x > 95 && x < 99) continue; const b = rnd(x, z, 12) < hurt; tree(x, z, 4 + (rnd(x, z, 13) * 3 | 0), b ? 0 : B.leaves, b ? B.char : B.log); }
}
export const DIAMOND = [30, 13, 27];
// The name, in gold: one row on wide screens, two on tall ones. Writing it again first puts back what was there.
let under;
export function sign(tall) {
  const area = f => { let i = 0; for (let x = 30; x <= 81; x++) for (let y = G + 1; y < H; y++) for (let z = 68; z <= 71; z++) f(x, y, z, i++); };
  if (under) area((x, y, z, i) => set(x, y, z, under[i])); else { under = []; area((x, y, z) => under.push(get(x, y, z))); }
  const rows = tall ? ['SHAS', 'HANK'] : ['SHASHANK'], up = G + (tall ? 8 : 9);
  rows.forEach((w, r) => [...w].forEach((ch, i) => { const x0 = 56 - w.length * 3 + i * 6, y0 = up + (rows.length - 1 - r) * 9; for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (FONT[ch][y * 5 + x] === '1') { set(x0 + x, y0 + 6 - y, 70, B.gold); set(x0 + x, y0 + 6 - y, 69, B.obsidian); } }));
  const w = rows[0].length * 3; box(56 - w - 2, G + 1, 68, 56 + w, G + 2, 71, B.cobble); for (let x = 56 - w - 1; x <= 56 + w; x++) { const k = Math.abs(((x - 56) % 12 + 12) % 12 - 6), top = up - 2 - (k < 2 ? 0 : 0); for (let y = G + 3; y <= up - 1; y++) if (y >= top || k > 4 - Math.max(0, y - (up - 5))) { set(x, y, 69, B.stone); set(x, y, 70, y >= top ? B.cobble : B.stone); } } box(55, G + 1, 68, 57, G + 3, 71, 0);
}
export function generate(tall) {
  terrain();
  for (let i = 0; i < 260; i++) { const x = 4 + rnd(i, 1, 50) * (W - 8) | 0, z = 4 + rnd(i, 2, 50) * (D - 8) | 0; if (!free(x, z) || Math.abs(x - 56) < 34 && z > 60 && z < 71 || Math.abs(x - 56) < 8 + (z - 70) * -.6 + 24 && z >= 71 || get(x, ground(x, z), z) === B.sand) continue; z < 30 || rnd(i, 3) > .7 ? tree(x, z, 5 + rnd(i, 4) * 4 | 0, B.pine) : tree(x, z, 4 + rnd(i, 4) * 2 | 0); }
  path(56, 104, 56, 74); path(56, 90, 40, 90); path(56, 92, 90, 94); path(56, 66, 56, 44); path(36, 44, 76, 44); path(76, 44, 97, 56); path(36, 44, 20, 46); path(20, 46, 18, 72); path(28, 68, 20, 70); path(36, 60, 24, 70);
  builds();
  sign(tall);
  [[51, 91], [61, 91], [53, 78], [59, 78], [48, 44], [65, 44], [30, 47], [28, 72]].forEach(p => lampPost(...p));
  const [a, b, c] = DIAMOND; box(a - 1, G + 1, c - 1, a + 1, G + 3, c + 4, 0); set(a, G + 1, c - 1, B.diamond); set(a + 1, G + 2, c - 1, B.diamond); set(a - 1, G + 1, c, B.coal); set(a - 1, G + 3, c + 4, B.lamp);
}

/* Mesh one 16 x 16 column of blocks: only faces you can see, darker in the corners */
const FACES = [[[1, 0, 0], [0, 0, -1]], [[-1, 0, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0]], [[0, -1, 0], [1, 0, 0]], [[0, 0, 1], [1, 0, 0]], [[0, 0, -1], [-1, 0, 0]]].map(([n, t]) => ({ n, t, b: [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]] }));
export function mesh(cx, cz) {
  const P = [], N = [], T = [], UV = [], K = [], I = [], solid = (x, y, z) => { const b = get(x, y, z); return b && !BLOCKS[b].see ? 1 : 0; };
  for (let y = 0; y < H; y++) for (let z = cz * CH; z < Math.min(D, cz * CH + CH); z++) for (let x = cx * CH; x < Math.min(W, cx * CH + CH); x++) {
    const id = get(x, y, z); if (!id) continue; const def = BLOCKS[id];
    FACES.forEach(({ n, t, b }, f) => {
      const nx = x + n[0], ny = y + n[1], nz = z + n[2]; if (ny < 0) return; const o = get(nx, ny, nz);
      if (o && (!BLOCKS[o].see || o === id && id === B.glass)) return; if (y < SEA - 3 && !o && (nx < 0 || nz < 0 || nx >= W || nz >= D)) return;
      const v = P.length / 3, layer = def.f[f === 2 ? 0 : f === 3 ? 2 : 1], ao = [];
      for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const q = [x + .5, y + .5, z + .5].map((c, i) => c + n[i] * .5 + t[i] * (u - .5) + b[i] * (w - .5)), su = u ? 1 : -1, sw = w ? 1 : -1;
        const s1 = solid(nx + t[0] * su, ny + t[1] * su, nz + t[2] * su), s2 = solid(nx + b[0] * sw, ny + b[1] * sw, nz + b[2] * sw), c = solid(nx + t[0] * su + b[0] * sw, ny + t[1] * su + b[1] * sw, nz + t[2] * su + b[2] * sw), a = s1 && s2 ? 0 : 3 - s1 - s2 - c;
        ao.push(a); P.push(...q); N.push(...n); T.push(...t); UV.push(u, w); K.push(layer, .4 + a * .2);
      }
      ao[0] + ao[2] < ao[1] + ao[3] ? I.push(v + 1, v + 2, v + 3, v + 1, v + 3, v) : I.push(v, v + 1, v + 2, v, v + 2, v + 3);
    });
  }
  return { P, N, T, UV, K, I };
}
// A free-standing box using the same textures, for the character, sheep and other props
export function boxMesh(w, h, d, layers) {
  const P = [], N = [], T = [], UV = [], K = [], I = [], s = [w, h, d];
  FACES.forEach(({ n, t, b }, f) => { const v = P.length / 3; for (const [u, q] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { for (let i = 0; i < 3; i++) P.push((n[i] * .5 + t[i] * (u - .5) + b[i] * (q - .5)) * s[i]); N.push(...n); T.push(...t); UV.push(u, q); K.push(layers[f === 2 ? 0 : f === 3 ? 2 : 1], 1); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); });
  return { P, N, T, UV, K, I };
}
// First block along a ray, and the empty cell in front of it
export function cast(o, d, reach) {
  const p = [Math.floor(o.x), Math.floor(o.y), Math.floor(o.z)], v = [d.x, d.y, d.z], s = v.map(Math.sign), del = v.map(a => a ? Math.abs(1 / a) : 1e9), q = [o.x, o.y, o.z], m = v.map((a, i) => a ? (a > 0 ? p[i] + 1 - q[i] : q[i] - p[i]) * del[i] : 1e9); let last = p.slice(), t = 0;
  while (t < reach) { if (get(...p)) return { hit: p, before: last, t }; last = p.slice(); const i = m[0] < m[1] ? (m[0] < m[2] ? 0 : 2) : m[1] < m[2] ? 1 : 2; t = m[i]; p[i] += s[i]; m[i] += del[i]; } return null;
}

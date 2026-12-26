// Block textures drawn in code: colour, bump (as a normal map), roughness and glow for every layer.
// All original pixel art at 16x16. Nothing here comes from Minecraft's own files.
export const S = 16;
const h2 = (x, y, s = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const pal = (...c) => c.map(c => [c >> 16, c >> 8 & 255, c & 255]);
const pick = (cs, t) => cs[Math.min(cs.length - 1, Math.max(0, Math.floor(t * cs.length)))];   // flat pixel colours, no blending
const dim = (c, k) => c.map(v => Math.min(255, v * k));
const run = (x, y, s, w = 3) => { const o = Math.floor(h2(y, 3, s) * w); return h2(Math.floor((x + o) / w), y, s); };   // short sideways streaks
const near = (x, y, s, n = 16) => (h2(x, y, s) * 2 + h2((x + 1) % n, y, s) + h2(x, (y + 1) % n, s)) / 4;                // softer clumps
const flat = (cs, s, h = .3) => (x, y) => { const t = h2(x, y, s); return { c: pick(cs, t), h: t * h, r: 1 }; };
const art = (rows, key, back) => (x, y) => { const c = key[rows[y]?.[x]]; return c ? { c: pal(c)[0], h: .8, r: .9 } : back(x, y); };

const GREEN = pal(0x5a8c36, 0x639a3c, 0x6ba342, 0x74ad49, 0x80b954), SOIL = pal(0x59402b, 0x6d4d34, 0x7d5a3e, 0x8a6547, 0x9a7455), GREY = pal(0x6b6b6b, 0x757575, 0x7e7e7e, 0x868686), OAK = pal(0x8f7347, 0xa08152, 0xad8d5b, 0xba9a65), BARK = pal(0x3d2f1b, 0x4d3b23, 0x5d482b, 0x6e5634);
const grass = flat(GREEN, 1), stone = (x, y) => { const t = run(x, y, 31, 4) * .7 + h2(x, y, 32) * .3; return { c: pick(GREY, t), h: t * .4, r: .95 }; };
const dirt = (x, y) => { const t = h2(x, y, 5); return t > .955 ? { c: [140, 134, 128], h: .4, r: 1 } : { c: pick(SOIL, near(x, y, 5) * 1.5 - .25), h: t * .3, r: 1 }; };
const planks = (x, y) => { const row = y >> 2, joint = x === [3, 11, 6, 14][row], seam = y % 4 === 3, t = run(x, y, 12, 5); return { c: seam || joint ? [98, 77, 46] : pick(OAK, t), h: seam || joint ? 0 : .6, r: .95 }; };
const STONES = [[2, 2], [7, 1], [12, 3], [4, 7], [10, 8], [15, 8], [1, 12], [7, 13], [12, 13]];
const cobble = (x, y, cs = pal(0x707070, 0x828282, 0x929292, 0xa2a2a2), dark = [78, 78, 78]) => { let a = 99, b = 99, id = 0, up = 0; STONES.forEach(([u, v], i) => { for (const p of [-16, 0, 16]) for (const q of [-16, 0, 16]) { const d = Math.hypot(x - u - p, (y - v - q) * 1.15); if (d < a) { b = a; a = d; id = i; up = y - v - q + x - u - p; } else if (d < b) b = d; } }); if (b - a < 1) return { c: dim(dark, .92 + h2(x, y, 4) * .25), h: 0, r: 1 }; return { c: pick(cs, .55 - up * .09 + h2(id, 1, 23) * .25 + h2(x, y, 24) * .15), h: .7, r: .95 }; };
const block = (cs, r, g = 0) => (x, y) => { const hi = x === 0 || y === 0, lo = x === 15 || y === 15, k = (x + y * 2) % 11; return { c: lo ? cs[0] : hi ? cs[4] : k < 2 ? cs[3] : pick(cs.slice(1, 4), .5 - (y - x) * .02 + (h2(x, y, 51) - .5) * .35), h: lo || hi ? .3 : .6, r, g }; };
const GEMS = [[3, 2], [4, 2], [3, 3], [4, 3], [5, 3], [10, 3], [11, 3], [11, 4], [12, 4], [6, 7], [7, 7], [7, 8], [2, 9], [3, 9], [3, 10], [11, 9], [12, 9], [12, 10], [13, 10], [6, 12], [7, 12], [7, 13], [8, 13], [12, 13]];
const ore = (cs, g = 0) => (x, y) => { const i = GEMS.findIndex(([a, b]) => a === x && b === y); return i >= 0 ? { c: cs[i % cs.length], h: .9, r: .4, g } : GEMS.some(([a, b]) => a === x - 1 && b === y - 1) ? { c: [88, 88, 88], h: .1, r: 1 } : stone(x, y); };
const wool = cs => (x, y) => ({ c: pick(cs, near(x, y, 61) * .7 + ((x + y) % 4 === 0 ? .28 : .12)), h: h2(x, y, 61) * .4, r: 1 });
const BOOKS = pal(0x9c2f2a, 0x3c5a9a, 0x4a7a3a, 0xb58a35, 0x6b3f7f, 0x8d8272, 0x2f6e74, 0x7b3b22);

const T = {
  grass_top: grass,
  dirt,
  grass_side: (x, y) => { const d = 2 + Math.floor(h2(x, 7, 7) * 3); return y < d ? grass(x, y) : y === d ? { c: dim(dirt(x, y).c, .78), h: 0, r: 1 } : dirt(x, y); },
  stone, cobble,
  snow: flat(pal(0xe9f3f5, 0xf3fafb, 0xfafefe, 0xffffff), 81, .2),
  snow_side: (x, y) => { const d = 3 + Math.floor(h2(x, 8, 8) * 2); return y < d ? { c: pick(pal(0xe4eff2, 0xf6fbfc, 0xffffff), h2(x, y, 82)), h: .5, r: 1 } : stone(x, y); },
  sand: flat(pal(0xcfc294, 0xd8cb9c, 0xdfd4a7, 0xe6dcb2), 84),
  log: (x, y) => { const col = h2(x, 1, 91), cut = h2(x, y >> 2, 92); return { c: pick(BARK, col * .6 + cut * .4), h: col * .6, r: 1 }; },
  log_top: (x, y) => { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return d > 7 ? { c: pick(BARK, h2(x, y, 92)), h: .7, r: 1 } : { c: Math.floor(d) % 2 ? pick(OAK, .55 + h2(x, y, 93) * .4) : pick(OAK, h2(x, y, 93) * .4), h: .4, r: 1 }; },
  leaves: (x, y) => { const n = h2(x, y, 101); return { c: pick(pal(0x2f5a1e, 0x3d7126, 0x4a852f, 0x5b9a3b), h2(x, y, 102)), h: n * .5, r: 1, a: n > .2 ? 1 : 0 }; },
  pine: (x, y) => { const n = h2(x, y, 103); return { c: pick(pal(0x28452a, 0x335636, 0x3e6741, 0x4b774d), h2(x, y, 104)), h: n * .5, r: 1, a: n > .16 ? 1 : 0 }; },
  planks,
  bricks: (x, y) => { const row = y >> 2, X = (x + (row % 2) * 4) % 8, m = y % 4 === 3 || X === 7; return m ? { c: pick(pal(0x9c9184, 0xaaa093), h2(x, y, 113)), h: 0, r: 1 } : { c: pick(pal(0x7f4536, 0x8f4f3e, 0x9c5a47, 0xa96653), h2(X >> 2, row + (x + (row % 2) * 4 >> 3) * 5, 111) * .6 + h2(x, y, 112) * .4), h: .5, r: 1 }; },
  gravel: (x, y) => { const t = near(x, y, 121); return { c: pick(pal(0x5f5a57, 0x77716e, 0x857f7c, 0x948c88, 0xa49a95), t * 1.5 - .25), h: t * .5, r: 1 }; },
  gold: block(pal(0xc98f1c, 0xf0bb34, 0xf9d849, 0xfdf07a, 0xfffbc4), .42, .1),
  iron: (x, y) => ({ c: y % 4 === 3 ? [176, 176, 176] : pick(pal(0xd4d4d4, 0xdedede, 0xe8e8e8), h2(x >> 2, y, 52)), h: y % 4 === 3 ? 0 : .4, r: .45 }),
  diamond_ore: ore(pal(0x3fd6d0, 0x8df5ee, 0xd8fffb, 0x5be3dd), .22),
  coal_ore: ore(pal(0x232323, 0x343434, 0x2a2a2a)),
  obsidian: (x, y) => { const t = near(x, y, 121); return { c: pick(pal(0x0d0a16, 0x141021, 0x1e1732, 0x30244b, 0x463766), t * 1.6 - .35), h: t * .4, r: .35 }; },
  lava: (x, y) => { const t = Math.sin((x + 3 * Math.sin(y * .7)) * .8) * .25 + near(x, y, 131) * .7 + .1; return { c: pick(pal(0xc4430c, 0xd95a12, 0xe87420, 0xf59a34, 0xffd062), t), h: .2, r: 1, g: .55 + t * .4 }; },
  lamp: (x, y) => { const e = x === 0 || y === 0 || x === 15 || y === 15; return e ? { c: pick(pal(0x6b4a28, 0x7d5832), h2(x, y, 142)), h: .5, r: 1 } : { c: (x + y) % 5 === 0 || x === 7 && y === 7 ? [255, 244, 196] : pick(pal(0xe6a64a, 0xf6c566, 0xffdf8c), h2(x, y, 141)), h: .2, r: .8, g: .95 }; },
  books: (x, y) => { if (y === 0 || y === 7 || y === 8 || y === 15) return { c: dim(planks(x, y % 3).c, y === 0 || y === 8 ? 1 : .72), h: .7, r: 1 }; const s = y > 8 ? 1 : 0, k = x >> 1, top = (s ? 9 : 1) + Math.floor(h2(k, s, 151) * 2.4); return y < top || (k === 5 && !s && x % 2) ? { c: [52, 40, 24], h: 0, r: 1 } : { c: dim(BOOKS[Math.floor(h2(k, s, 152) * 8)], y === top + 2 ? 1.45 : x % 2 ? .78 : 1), h: .6, r: 1 }; },
  red: wool(pal(0x8e1f1c, 0x9d2622, 0xab2d28, 0xb8352f)),
  white: wool(pal(0xdcdfe0, 0xe6e9ea, 0xeff1f2, 0xf8f9f9)),
  quartz: (x, y) => ({ c: x === 15 || y === 15 ? [214, 206, 196] : pick(pal(0xe9e4dc, 0xeee9e2, 0xf3efe9), run(x, y, 71, 4)), h: x === 15 || y === 15 ? .2 : .5, r: .6 }),
  lapis: block(pal(0x16307c, 0x1f47a6, 0x2857bd, 0x3a6bd0, 0x5b8ae4), .5),
  glass: (x, y) => { const e = x === 0 || y === 0 || x === 15 || y === 15, l = (x + y === 7 && x > 1 && x < 6) || (x + y === 9 && x > 2 && x < 5) || (x + y === 21 && x > 10 && x < 13); return e ? { c: [206, 228, 232], h: .5, r: .4 } : l ? { c: [236, 248, 250], h: .4, r: .4 } : { c: [200, 225, 230], h: .4, r: .4, a: 0 }; },
  char: (x, y) => { const b = T.log(x, y); return h2(x, y >> 1, 161) > .86 ? { c: [255, 128, 36], h: .1, r: 1, g: .9 } : { c: dim(b.c, .36), h: b.h, r: 1 }; },
  ash: (x, y) => { const d = dirt(x, y); return h2(x, y, 171) > .97 ? { c: [255, 110, 30], h: .2, r: 1, g: 1 } : { c: dim(d.c, .34).map(v => v + 12), h: d.h, r: 1 }; },
  craft_top: (x, y) => { const e = x === 0 || y === 0 || x === 15 || y === 15, g = x === 5 || x === 10 || y === 5 || y === 10; return e ? { c: pal(0x6b4a28)[0], h: .6, r: 1 } : g ? { c: pal(0x563a1e)[0], h: .1, r: 1 } : { c: pick(pal(0xa67a4a, 0xb58755, 0xc09461), h2(x, y, 175)), h: .6, r: 1 }; },
  craft_side: art(['................', 'dddddddddddddddd', '................', '................', '..ss......mmmm..', '..sss.....mmmm..', '..ssss....mhhm..', '..sssss....hh...', '..ssssd....hh...', '...sssd....hh...', '....hh.....hh...', '....hh.....hh...', '....hh.....hh...', '...........hh...', '................', 'dddddddddddddddd'], { d: 0x4f3519, s: 0xc9c9c9, m: 0xb4b4b4, h: 0x70502c }, planks),
  road: flat(pal(0x3a3d42, 0x3f4247, 0x44474c), 181, .15),
  note: art(['................', '.dddddddddddddd.', '.d............d.', '.d....nnnnn...d.', '.d....nnnnn...d.', '.d....n...n...d.', '.d....n...n...d.', '.d....n...n...d.', '.d....n...n...d.', '.d..nnn.nnn...d.', '.d..nnn.nnn...d.', '.d............d.', '.d............d.', '.d............d.', '.dddddddddddddd.', '................'], { d: 0x4a2f20, n: 0xffd67a }, flat(pal(0x6d4834, 0x7a523b, 0x865c43), 191)),
};
export const LAYER = Object.fromEntries(Object.keys(T).map((k, i) => [k, i]));
export const METAL = { gold: .55, iron: .4, lapis: .1 };

export function paint() {
  const names = Object.keys(T), n = names.length, A = new Uint8Array(S * S * 4 * n), B = new Uint8Array(S * S * 4 * n), H = new Float32Array(S * S);
  names.forEach((name, k) => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const t = T[name](x, y), i = ((S - 1 - y) * S + x), o = (k * S * S + i) * 4; H[i] = t.h;   // rows run bottom to top for WebGL
      A[o] = t.c[0]; A[o + 1] = t.c[1]; A[o + 2] = t.c[2]; A[o + 3] = (t.a ?? 1) * 255; B[o + 2] = t.r * 255; B[o + 3] = (t.g || 0) * 255;
    }
    const at = (x, y) => H[((y + S) % S) * S + (x + S) % S];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * .55, dy = (at(x, y - 1) - at(x, y + 1)) * .55, l = Math.hypot(dx, dy, 1), o = (k * S * S + y * S + x) * 4;
      B[o] = (dx / l * .5 + .5) * 255; B[o + 1] = (dy / l * .5 + .5) * 255;
    }
  });
  return { A, B, n, names };
}
// A small isometric picture of a block, for the hotbar
export function icon(A, top, side, size = 48) {
  const tile = (l, shade) => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), d = g.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const s = (l * S * S + (S - 1 - y) * S + x) * 4, o = (y * S + x) * 4; for (let j = 0; j < 3; j++) d.data[o + j] = A[s + j] * shade; d.data[o + 3] = A[s + 3]; } g.putImageData(d, 0, 0); return c; };
  const c = document.createElement('canvas'), g = c.getContext('2d'), u = size / 2, k = 1 / S; c.width = c.height = size; g.imageSmoothingEnabled = false;
  g.setTransform(u * k, u * .5 * k, -u * k, u * .5 * k, u, 0); g.drawImage(tile(top, 1), 0, 0);
  g.setTransform(u * k, u * .5 * k, 0, u * k, 0, u * .5); g.drawImage(tile(side, .78), 0, 0);
  g.setTransform(u * k, -u * .5 * k, 0, u * k, u, u); g.drawImage(tile(side, .56), 0, 0); return c;
}

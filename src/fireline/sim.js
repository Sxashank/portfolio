// Wildfire simulator and planners, written from chapters 3 to 5 of the HPO-CRMAB report.
// Two 10 x 10 regions, hidden fire, a shared budget of 8 per turn, 6 turns of 5 steps.
export const N = 10, CELLS = N * N, TURNS = 6, STEPS = 5, BUDGET = 8, MIN = 2, MAX = 6, MAX_SCANS = 4;
const BURN = 2, WET = 3, PUT_OUT = .9, U = 0, F = 1, X = 2;
export const CAMERAS = {
  wide: { name: 'Wide and clear', r: 2, cost: .25, q1: 1, q0: 0 },
  narrow: { name: 'Narrow and clear', r: 1, cost: .5, q1: 1, q0: 0 },
  noisy: { name: 'Narrow and noisy', r: 1, cost: .5, q1: .8, q0: .05 },
};
const near = Array.from({ length: CELLS }, (_, c) => { const x = c % N, y = c / N | 0, o = []; if (x) o.push(c - 1); if (x < N - 1) o.push(c + 1); if (y) o.push(c - N); if (y < N - 1) o.push(c + N); return o; });
const foot = [1, 2].map(r => Array.from({ length: CELLS }, (_, c) => { const x = c % N, y = c / N | 0, o = []; for (let j = Math.max(0, y - r); j <= Math.min(N - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(N - 1, x + r); i++) o.push(j * N + i); return o; }));
export const footprint = (cam, c) => foot[cam.r - 1][c];

export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// One fixed random number per event, so every player faces the same luck on the same seed.
const luck = (...k) => { let h = 2166136261; for (const v of k) { h = Math.imul(h ^ v, 16777619); h ^= h >>> 13; } h = Math.imul(h ^ h >>> 16, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; };

const region = p => ({ p, f: new Uint8Array(CELLS), age: new Uint8Array(CELLS), wet: new Uint8Array(CELLS), bF: new Float64Array(CELLS).fill(1 / CELLS), bX: new Float64Array(CELLS), seen: new Int8Array(CELLS).fill(-1) });
const copy = r => ({ p: r.p, f: r.f.slice(), age: r.age.slice(), wet: r.wet.slice(), bF: r.bF.slice(), bX: r.bX.slice() });
export function newGame(seed, cam) {
  const r = rng(seed * 7919 + 13), fast = r() < .5 ? 0 : 1, regions = [0, 1].map(i => region(i === fast ? .45 : .25));
  regions.forEach(g => { const c = r() * CELLS | 0; g.f[c] = F; g.age[c] = BURN; });
  return { seed, cam, fast, turn: 0, regions };
}
export const damage = r => { let n = 0; for (const v of r.f) n += v !== U; return n; };
export const total = g => g.regions.reduce((a, r) => a + damage(r), 0);
export const contained = g => g.regions.every(r => damage(r) <= 10);

/* What the crew can see and do */
export function scan(r, cam, c, rand, record) {
  for (const x of footprint(cam, c)) {
    const hit = rand(x) < (r.f[x] === F ? cam.q1 : cam.q0), a = hit ? cam.q1 : 1 - cam.q1, b = hit ? cam.q0 : 1 - cam.q0;
    const z = r.bF[x] * a + (1 - r.bF[x]) * b;
    if (z > 1e-12) { r.bX[x] = r.bX[x] * b / z; r.bF[x] = r.bF[x] * a / z; } else { r.bF[x] = hit ? 1 : 0; if (hit) r.bX[x] = 0; }
    if (record) r.seen[x] = hit ? 1 : 0;
  }
}
export function drop(r, c, rand) {
  if (r.f[c] === F && rand() < PUT_OUT) { r.f[c] = X; r.age[c] = 0; }
  r.wet[c] = WET; const m = r.bF[c] * PUT_OUT; r.bF[c] -= m; r.bX[c] += m;
}
const lit = new Uint8Array(CELLS), nF = new Float64Array(CELLS);
export function spread(r, rand) {
  lit.fill(0);
  for (let c = 0; c < CELLS; c++) if (r.f[c] === F) for (const d of near[c]) if (r.f[d] === U && !r.wet[d] && !lit[d] && rand(c, d) < r.p) lit[d] = 1;
  const q = Math.log(1 - r.p);
  for (let c = 0; c < CELLS; c++) { let s = 0; for (const d of near[c]) s += r.bF[d]; nF[c] = r.wet[c] ? 0 : (1 - r.bF[c] - r.bX[c]) * (1 - Math.exp(q * s)); }
  for (let c = 0; c < CELLS; c++) {
    if (r.f[c] === F && --r.age[c] === 0) r.f[c] = X;
    if (lit[c]) { r.f[c] = F; r.age[c] = BURN; }
    const out = r.bF[c] / BURN; r.bX[c] += out; r.bF[c] += nF[c] - out; if (r.wet[c]) r.wet[c]--;
  }
}

/* Where to look, and where to drop */
const ENT = Float64Array.from({ length: 1025 }, (_, i) => { const p = i / 1024; return p <= 0 || p >= 1 ? 0 : -p * Math.log(p) - (1 - p) * Math.log(1 - p); });
const sum = new Float64Array((N + 1) * (N + 1));
// Pick the camera position that covers the most uncertainty, using running totals so each position costs four lookups.
function bestScan(r, cam, used) {
  const W = N + 1, R = cam.r;
  for (let y = 0; y < N; y++) for (let x = 0, row = 0; x < N; x++) { const c = y * N + x; row += used[c] ? 0 : ENT[Math.min(1024, r.bF[c] * 1024 + .5 | 0)]; sum[(y + 1) * W + x + 1] = sum[y * W + x + 1] + row; }
  let best = 0, top = -1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(N, x + R + 1), y0 = Math.max(0, y - R) * W, y1 = Math.min(N, y + R + 1) * W, v = sum[y1 + x1] - sum[y0 + x1] - sum[y1 + x0] + sum[y0 + x0];
    if (v > top + 1e-12) { top = v; best = y * N + x; }
  }
  for (const x of foot[R - 1][best]) used[x] = 1; return best;
}
const score = new Float64Array(CELLS);
function dropCells(r, n) {
  const q = Math.log(1 - r.p), out = []; score.fill(0);
  for (let c = 0; c < CELLS; c++) { if (r.wet[c]) continue; let s = 0; for (const d of near[c]) s += r.bF[d]; score[c] = Math.max(r.bF[c], .7 * (1 - Math.exp(q * s)) * (1 - r.bF[c] - r.bX[c])); }
  while (out.length < n) { let b = -1, t = 1e-9; for (let c = 0; c < CELLS; c++) if (score[c] > t) { t = score[c]; b = c; } if (b < 0) break; out.push(b); score[b] = 0; }
  return out;
}
const top = r => { let m = 0; for (const v of r.bF) if (v > m) m = v; return m; };
const baseScans = r => top(r) < .5 ? 2 : 1;
function act(r, cam, u, m, randScan, randDrop, log) {
  const used = new Uint8Array(CELLS), scans = [];
  for (let i = 0; i < m; i++) { const c = bestScan(r, cam, used); scans.push(c); scan(r, cam, c, x => randScan(i, x), !!log); }
  const drops = dropCells(r, Math.floor(u - cam.cost * m + 1e-9));
  drops.forEach((c, i) => drop(r, c, () => randDrop(i, c)));
  if (log) log.push({ scans, drops, spent: u });
}

/* Rollouts: sample fires that fit the belief, play them forward with a simple rule, average the damage */
function imagine(r, rand) {
  const s = copy(r);
  for (let c = 0; c < CELLS; c++) { const v = rand(); if (v < r.bF[c]) { s.f[c] = F; s.age[c] = rand() < .5 ? 1 : 2; } else { s.f[c] = v < r.bF[c] + r.bX[c] ? X : U; s.age[c] = 0; } }
  return s;
}
function rollout(r, cam, u, first, h, seed) {
  const rand = rng(seed), s = imagine(r, rand);
  for (let e = 0; e < h; e++) { act(s, cam, u, e || first == null ? baseScans(s) : first, rand, rand); for (let k = 0; k < STEPS; k++) spread(s, rand); }
  return damage(s);
}
const mean = (n, f) => { let s = 0; for (let i = 0; i < n; i++) s += f(i); return s / n; };
const most = (cam, u) => Math.min(MAX_SCANS, Math.floor(u / cam.cost));
function split(g, h, L) {
  const V = g.regions.map((r, i) => { const v = []; for (let u = MIN; u <= MAX; u++) v[u] = mean(L, l => rollout(r, g.cam, u, null, h, g.seed * 977 + g.turn * 131 + i * 17 + l * 7)); return v; });
  let best = 4, t = 1e9; for (let u = MIN; u <= MAX; u++) { const d = V[0][u] + V[1][BUDGET - u] + Math.abs(u - 4) * 1e-6; if (d < t) { t = d; best = u; } } return [best, BUDGET - best];
}
function scansFor(g, i, u, h, L) {
  let best = 0, t = 1e9; for (let m = 0; m <= most(g.cam, u); m++) { const d = mean(L, l => rollout(g.regions[i], g.cam, u, m, h, g.seed * 577 + g.turn * 71 + i * 19 + l * 11)); if (d < t - 1e-9) { t = d; best = m; } } return best;
}
export const PLANNERS = {
  full: g => { const h = TURNS - g.turn, u = split(g, h, 32); return u.map((b, i) => [b, scansFor(g, i, b, h, 32)]); },
  short: g => { const h = TURNS - g.turn, u = split(g, Math.min(2, h), 8); return u.map((b, i) => [b, scansFor(g, i, b, Math.min(3, h), 8)]); },
  step: g => { const u = split(g, Math.min(2, TURNS - g.turn), 8); return u.map((b, i) => [b, scansFor(g, i, b, 1, 32)]); },
  equal: g => g.regions.map(r => [4, baseScans(r)]),
  greedy: g => { const e = g.regions.map(r => r.bF.reduce((a, b) => a + b, 0)), u = Math.max(MIN, Math.min(MAX, Math.round(BUDGET * e[0] / (e[0] + e[1] || 1)))); return [[u, 0], [BUDGET - u, 0]]; },
};
export const worldLuck = (g, i) => ({
  scan: (k, x) => luck(g.seed, 1, i, g.turn, k, x), drop: c => luck(g.seed, 2, i, g.turn, c), spread: s => (c, d) => luck(g.seed, 3, i, g.turn * STEPS + s, c, d),
});
export function burnStep(g, s) { g.regions.forEach((r, i) => spread(r, worldLuck(g, i).spread(s))); }
export function planTurn(g, name, onStep) {
  const log = [], plan = PLANNERS[name](g);
  plan.forEach(([u, m], i) => { const w = worldLuck(g, i); act(g.regions[i], g.cam, u, m, w.scan, (_, c) => w.drop(c), log); });
  for (let s = 0; s < STEPS; s++) { burnStep(g, s); onStep?.(); } g.turn++; return log;
}
export function play(seed, cam, name) { const g = newGame(seed, cam); while (g.turn < TURNS) planTurn(g, name); return g; }

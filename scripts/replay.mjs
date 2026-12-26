// Records one fire twice, left alone and with the planner, for the replay on the home page.
// Run: node scripts/replay.mjs > src/data/replay.json
import { CAMERAS, STEPS, TURNS, burnStep, newGame, planTurn, total } from '../src/fireline/sim.js';
const shot = g => g.regions.map(r => [...r.f].map((v, c) => v || (r.wet[c] ? 3 : 0)).join('')).join('');
const alone = seed => { const g = newGame(seed, CAMERAS.wide), out = [shot(g)]; for (let t = 0; t < TURNS; t++) { for (let s = 0; s < STEPS; s++) { burnStep(g, s); out.push(shot(g)); } g.turn++; } return [out, total(g)]; };
const helped = seed => { const g = newGame(seed, CAMERAS.wide), out = [shot(g)]; while (g.turn < TURNS) planTurn(g, 'full', () => out.push(shot(g))); return [out, total(g)]; };
// The most ordinary fire of 60: the one whose two results sit closest to the averages
const all = Array.from({ length: 60 }, (_, i) => { const s = 100 + i; return { s, a: alone(s), b: helped(s) }; }), mean = k => all.reduce((n, x) => n + x[k][1], 0) / all.length, A = mean('a'), B = mean('b');
const pick = all.sort((x, y) => Math.abs(x.a[1] - A) + Math.abs(x.b[1] - B) - Math.abs(y.a[1] - A) - Math.abs(y.b[1] - B))[0];
console.log(JSON.stringify({ seed: pick.s, games: all.length, average: [Math.round(A), Math.round(B)], alone: pick.a[0], planner: pick.b[0] }));

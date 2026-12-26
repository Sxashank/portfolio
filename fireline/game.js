import { newGame, scan, drop, burnStep, worldLuck, footprint, total, contained, damage, CAMERAS, CELLS, N, TURNS, STEPS, BUDGET, MIN, MAX, MAX_SCANS } from './sim.js';
const $ = id => document.getElementById(id), el = (t, x, c) => { const n = document.createElement(t); if (x != null) n.textContent = x; if (c) n.className = c; return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
let camId = 'noisy', tool = 'scan', g, spent, scans, drops, busy = false, seed = 0;
const cost = () => tool === 'scan' ? g.cam.cost : 1, left = () => BUDGET - spent[0] - spent[1];
const say = t => $('say').textContent = t;

const button = (id, text, on) => { const b = el('button', text); b.type = 'button'; b.dataset.id = id; b.onclick = () => !busy && on(id); return b; };
$('cams').append(...Object.entries(CAMERAS).map(([k, c]) => button(k, c.name, id => { camId = id; start(); })));
$('tools').append(button('scan', 'Scan', setTool), button('drop', 'Drop water, 1 point', setTool));
function setTool(t) { tool = t; draw(); }
$('points').append(...Array.from({ length: BUDGET }, () => el('i')));
const cells = [0, 1].map(i => {
  const box = el('div'), grid = el('div', null, 'grid'), info = el('p'); box.append(el('h3', i ? 'East forest' : 'West forest'), info, grid);
  const list = Array.from({ length: CELLS }, (_, c) => {
    const b = el('button', null, 'cell'); b.type = 'button'; b.append(el('i')); b.tabIndex = c ? -1 : 0;
    b.onclick = () => use(i, c); b.onpointerenter = b.onfocus = () => aim(i, c); b.onpointerleave = b.onblur = () => aim(i, -1);
    b.onkeydown = e => { const d = { ArrowLeft: c % N ? -1 : 0, ArrowRight: c % N < N - 1 ? 1 : 0, ArrowUp: c >= N ? -N : 0, ArrowDown: c < CELLS - N ? N : 0 }[e.key]; if (d == null) return; e.preventDefault(); if (d) { b.tabIndex = -1; list[c + d].tabIndex = 0; list[c + d].focus(); } };
    return b;
  });
  grid.append(...list); $('boards').append(box); return Object.assign(list, { info });
});
function aim(i, c) { const over = c < 0 || busy || !g || g.turn >= TURNS ? [] : tool === 'scan' ? footprint(g.cam, c) : [c]; cells[i].forEach((b, k) => b.classList.toggle('aim', over.includes(k))); }

export function start(s = Math.random() * 1e6 | 0) {
  seed = s; g = newGame(seed, CAMERAS[camId]); fresh(); $('result').hidden = true; tool = 'scan'; draw();
  say(`${g.fast ? 'The east' : 'The west'} forest is dry, so fire moves faster there. Start by scanning.`);
}
function fresh() { spent = [0, 0]; scans = [0, 0]; drops = [0, 0]; g.regions.forEach(r => { r.old = r.seen.slice(); r.seen.fill(-1); }); }
function draw(reveal) {
  $('cams').childNodes.forEach(b => b.setAttribute('aria-pressed', b.dataset.id === camId));
  $('tools').childNodes.forEach(b => { b.setAttribute('aria-pressed', b.dataset.id === tool); if (b.dataset.id === 'scan') b.textContent = `Scan, ${g.cam.cost} point`; });
  $('turn').textContent = g.turn < TURNS ? `Turn ${g.turn + 1} of ${TURNS}` : 'Fire is over';
  [...$('points').children].forEach((d, k) => d.style.clipPath = `inset(${100 - 100 * Math.max(0, Math.min(1, left() - k))}% 0 0)`);
  $('points').setAttribute('aria-label', `${left()} points left`);
  document.body.classList.toggle('guess', $('hint').checked && !reveal);
  g.regions.forEach((r, i) => {
    cells[i].info.textContent = reveal ? `${damage(r)} of 100 cells burned` : `${i === g.fast ? 'Dry, fire moves fast' : 'Damp, fire moves slowly'}. ${spent[i]} of ${MAX} points used, ${MAX_SCANS - scans[i]} scans left.`;
    cells[i].forEach((b, c) => {
      const state = reveal ? ['', 'fire', 'gone'][r.f[c]] : r.seen[c] === 1 ? 'yes' : r.seen[c] === 0 ? 'no' : r.old[c] === 1 ? 'was' : '';
      b.className = `cell ${state}${r.wet[c] && !reveal ? ' wet' : ''}`; b.style.setProperty('--g', Math.min(.95, r.bF[c] * 1.4).toFixed(2));
      b.setAttribute('aria-label', `Row ${(c / N | 0) + 1}, column ${c % N + 1}${{ yes: ', fire seen', no: ', no fire seen', was: ', fire seen last turn', fire: ', burning', gone: ', burnt' }[state] || ''}${r.wet[c] ? ', wet' : ''}`);
    });
  });
  $('end').disabled = busy || g.turn >= TURNS;
}
function use(i, c) {
  if (busy || g.turn >= TURNS) return;
  const r = g.regions[i], w = worldLuck(g, i), k = cost();
  if (tool === 'scan' && scans[i] >= MAX_SCANS) return say(`That forest has had its ${MAX_SCANS} scans this turn.`);
  if (spent[i] + k > MAX) return say(`You can spend at most ${MAX} points on one forest each turn.`);
  if (left() < k) return say('Not enough points left. End the turn.');
  // every turn each forest must get at least 2 points, as in the study
  if (BUDGET - spent[1 - i] < 0 || spent[i] + k > BUDGET - Math.max(MIN, spent[1 - i])) return say(`Keep ${MIN} points for the other forest.`);
  if (tool === 'scan') { scan(r, g.cam, c, x => w.scan(scans[i], x), true); scans[i]++; const hits = footprint(g.cam, c).filter(x => r.seen[x] === 1).length; say(hits ? `The camera reports fire in ${hits} ${hits > 1 ? 'cells' : 'cell'}.${g.cam.q1 < 1 ? ' It can be wrong.' : ''}` : `Nothing seen there.${g.cam.q1 < 1 ? ' It misses 1 fire in 5.' : ''}`); }
  else { if (r.wet[c]) return say('That cell is already wet.'); drop(r, c, () => w.drop(c)); drops[i]++; say('Water dropped.'); }
  spent[i] += k; draw(); aim(i, c);
}
$('end').onclick = async () => {
  if (busy) return; busy = true; draw(); say('The fire is moving.');
  for (let s = 0; s < STEPS; s++) { burnStep(g, s); draw(); await wait(170); }
  g.turn++; fresh(); busy = false;
  if (g.turn < TURNS) { draw(); say(`Turn ${g.turn + 1}. What you saw last turn is out of date, so look again.`); } else finish();
};
$('hint').onchange = () => draw(g.turn >= TURNS); $('fresh').onclick = () => !busy && start();
async function finish() {
  draw(true); const mine = total(g), box = $('result'), at = seed, cam = camId; say('The smoke has cleared. This is what really burned.');
  box.hidden = false; box.replaceChildren(el('h2', 'The planner is taking its turn…')); box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
  const worker = new Worker(new URL('worker.js', import.meta.url), { type: 'module' });
  worker.onerror = () => box.replaceChildren(el('h2', `You lost ${mine} cells`), el('p', "The planner couldn't run in this browser."));
  worker.onmessage = ({ data }) => {
    worker.terminate(); if (at !== seed || cam !== camId) return;
    const p = data.full, rows = [['You', mine, 'you'], ['My planner', p], ['One step ahead', data.step], ['Equal split', data.equal]], bars = el('div', null, 'score');
    bars.append(...rows.map(([n, v, c]) => { const d = el('div', null, c), s = el('span'), i = el('i'); i.style.width = v / 2 + '%'; s.append(i); d.append(el('span', n), s, el('b', v)); return d; }));
    const again = el('button', 'Try a new fire', 'main'); again.type = 'button'; again.onclick = () => { start(); scrollTo({ top: $('cams').offsetTop - 20, behavior: calm ? 'auto' : 'smooth' }); };
    box.replaceChildren(el('h2', mine < p ? 'You beat the planner' : mine === p ? 'You tied with the planner' : 'The planner wins this one'),
      el('p', `Cells burned out of 200, with the same fire and the same luck. ${contained(g) ? 'You contained both fires.' : 'A fire counts as contained at 10 cells or fewer in each forest.'} One game proves little: in the study the planner was better than one-step planning in 21 of 40 noisy games and worse in 15.`), bars, again);
  };
  worker.postMessage({ seed, cam: camId });
}
start(+new URLSearchParams(location.search).get('seed') || undefined);

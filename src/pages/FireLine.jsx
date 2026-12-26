import { useEffect, useReducer, useRef, useState } from 'react';
import { BUDGET, CAMERAS, CELLS, MAX, MAX_SCANS, MIN, N, STEPS, TURNS, burnStep, contained, damage, drop, footprint, newGame, scan, total, worldLuck } from '../fireline/sim.js';
import './fireline.css';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const NAMES = ['West forest', 'East forest'], WORDS = { yes: ', fire seen', no: ', no fire seen', was: ', fire seen last turn', fire: ', burning', gone: ', burnt' };
const fresh = G => { G.spent = [0, 0]; G.scans = [0, 0]; G.game.regions.forEach(r => { r.old = r.seen.slice(); r.seen.fill(-1); }); };
const make = (cam, seed = Math.random() * 1e6 | 0) => { const G = { cam, seed, busy: false, game: newGame(seed, CAMERAS[cam]) }; fresh(G); G.say = `${G.game.fast ? 'The east' : 'The west'} forest is dry, so fire moves faster there. Start by scanning.`; return G; };

function Forest({ G, i, tool, reveal, onUse }) {
  const r = G.game.regions[i], [aim, setAim] = useState(-1), [tab, setTab] = useState(0), grid = useRef(null);
  const over = aim < 0 || G.busy || reveal ? [] : tool === 'scan' ? footprint(G.game.cam, aim) : [aim];
  const key = (e, c) => { const d = { ArrowLeft: c % N ? -1 : 0, ArrowRight: c % N < N - 1 ? 1 : 0, ArrowUp: c >= N ? -N : 0, ArrowDown: c < CELLS - N ? N : 0 }[e.key]; if (d == null) return; e.preventDefault(); if (d) { setTab(c + d); grid.current.children[c + d].focus(); } };
  return (
    <div><h3>{NAMES[i]}</h3>
      <p>{reveal ? `${damage(r)} of 100 cells burned` : `${i === G.game.fast ? 'Dry, fire moves fast' : 'Damp, fire moves slowly'}. ${G.spent[i]} of ${MAX} points used, ${MAX_SCANS - G.scans[i]} scans left.`}</p>
      <div className="trees" ref={grid} onPointerLeave={() => setAim(-1)}>{Array.from({ length: CELLS }, (_, c) => {
        const state = reveal ? ['', 'fire', 'gone'][r.f[c]] : r.seen[c] === 1 ? 'yes' : r.seen[c] === 0 ? 'no' : r.old[c] === 1 ? 'was' : '';
        return <button key={c} type="button" tabIndex={c === tab ? 0 : -1} className={`cell ${state}${r.wet[c] && !reveal ? ' wet' : ''}${over.includes(c) ? ' aim' : ''}`} style={{ '--g': Math.min(.95, r.bF[c] * 1.4).toFixed(2) }} aria-label={`Row ${(c / N | 0) + 1}, column ${c % N + 1}${WORDS[state] || ''}${r.wet[c] ? ', wet' : ''}`} onClick={() => onUse(i, c)} onPointerEnter={() => setAim(c)} onFocus={() => setAim(c)} onBlur={() => setAim(-1)} onKeyDown={e => key(e, c)}><i /></button>;
      })}</div>
    </div>
  );
}

function Result({ G, onAgain }) {
  const [rival, setRival] = useState(null), mine = total(G.game), box = useRef(null);
  useEffect(() => {
    box.current.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
    const w = new Worker(new URL('../fireline/worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => setRival(e.data); w.onerror = () => setRival({ failed: true }); w.postMessage({ seed: G.seed, cam: G.cam }); return () => w.terminate();
  }, []);
  if (!rival) return <section id="result" ref={box}><h2>The planner is taking its turn…</h2></section>;
  if (rival.failed) return <section id="result" ref={box}><h2>You lost {mine} cells</h2><p>The planner couldn't run in this browser.</p></section>;
  const p = rival.full;
  return (
    <section id="result" ref={box}><h2>{mine < p ? 'You beat the planner' : mine === p ? 'You tied with the planner' : 'The planner wins this one'}</h2>
      <p>Cells burned out of 200, with the same fire and the same luck. {contained(G.game) ? 'You contained both fires.' : 'A fire counts as contained at 10 cells or fewer in each forest.'} One game proves little: in the study the planner was better than one-step planning in 21 of 40 noisy games and worse in 15.</p>
      <div className="score">{[['You', mine, 'you'], ['My planner', p], ['One step ahead', rival.step], ['Equal split', rival.equal]].map(([n, v, c]) => <div key={n} className={c}><span>{n}</span><span><i style={{ width: v / 2 + '%' }} /></span><b>{v}</b></div>)}</div>
      <button type="button" className="main" onClick={onAgain}>Try a new fire</button>
    </section>
  );
}

export default function FireLine() {
  const [, redraw] = useReducer(n => n + 1, 0), [tool, setTool] = useState('scan'), [hint, setHint] = useState(false), ref = useRef(null), top = useRef(null), alive = useRef(true);
  if (!ref.current) ref.current = make('wide', +new URLSearchParams(location.search).get('seed') || undefined);
  const G = ref.current, over = G.game.turn >= TURNS, cost = tool === 'scan' ? G.game.cam.cost : 1, left = BUDGET - G.spent[0] - G.spent[1];
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const start = cam => { if (G.busy) return; ref.current = make(cam); setTool('scan'); redraw(); }, say = t => { G.say = t; redraw(); };
  function use(i, c) {
    if (G.busy || over) return; const r = G.game.regions[i], luck = worldLuck(G.game, i), noisy = G.game.cam.q1 < 1;
    if (tool === 'scan' && G.scans[i] >= MAX_SCANS) return say(`That forest has had its ${MAX_SCANS} scans this turn.`);
    if (G.spent[i] + cost > MAX) return say(`You can spend at most ${MAX} points on one forest each turn.`);
    if (left < cost) return say('Not enough points left. End the turn.');
    // every turn each forest must get at least 2 points, as in the study
    if (G.spent[i] + cost > BUDGET - Math.max(MIN, G.spent[1 - i])) return say(`Keep ${MIN} points for the other forest.`);
    if (tool === 'scan') { scan(r, G.game.cam, c, x => luck.scan(G.scans[i], x), true); G.scans[i]++; const hits = footprint(G.game.cam, c).filter(x => r.seen[x] === 1).length; G.say = hits ? `The camera reports fire in ${hits} ${hits > 1 ? 'cells' : 'cell'}.${noisy ? ' It can be wrong.' : ''}` : `Nothing seen there.${noisy ? ' It misses 1 fire in 5.' : ''}`; }
    else { if (r.wet[c]) return say('That cell is already wet.'); drop(r, c, () => luck.drop(c)); G.say = 'Water dropped.'; }
    G.spent[i] += cost; redraw();
  }
  async function end() {
    if (G.busy) return; G.busy = true; say('The fire is moving.');
    for (let s = 0; s < STEPS; s++) { burnStep(G.game, s); redraw(); await wait(170); if (!alive.current) return; }
    G.game.turn++; fresh(G); G.busy = false; say(G.game.turn < TURNS ? `Turn ${G.game.turn + 1}. What you saw last turn is out of date, so look again.` : 'The smoke has cleared. This is what really burned.');
  }
  return (
    <div className={`fireline${hint && !over ? ' guess' : ''}`}>
      <header><a href="/#research">Back to Sai Shashank</a><a href="https://github.com/Sxashank/portfolio">Code</a></header>
      <main>
        <h1>Fire Line</h1>
        <p className="lead">There is one hidden fire in each forest. You have 8 points a turn to find it and stop it. Then see what my research planner does with the same fire.</p>
        <ol className="how"><li><b>Scan</b> to look for fire. Orange means the camera thinks it sees fire.</li><li><b>Drop water</b> to put out a cell, or to wet it so fire can't enter for 3 steps.</li><li><b>End the turn</b> and the fire moves 5 steps. You get 6 turns.</li></ol>
        <div className="setup" ref={top}><div className="pick" role="group" aria-label="Camera">{Object.entries(CAMERAS).map(([k, c]) => <button key={k} type="button" aria-pressed={G.cam === k} onClick={() => start(k)}>{c.name}</button>)}</div><button type="button" onClick={() => start(G.cam)}>New fire</button></div>
        <div className="hud"><p>{over ? 'Fire is over' : `Turn ${G.game.turn + 1} of ${TURNS}`}</p><div id="points" role="img" aria-label={`${left} points left`}>{Array.from({ length: BUDGET }, (_, k) => <i key={k} style={{ clipPath: `inset(${100 - 100 * Math.max(0, Math.min(1, left - k))}% 0 0)` }} />)}</div>
          <div className="pick" role="group" aria-label="Tool"><button type="button" aria-pressed={tool === 'scan'} onClick={() => setTool('scan')}>Scan, {G.game.cam.cost} point</button><button type="button" aria-pressed={tool === 'drop'} onClick={() => setTool('drop')}>Drop water, 1 point</button></div></div>
        <div className="boards">{[0, 1].map(i => <Forest key={i} {...{ G, i, tool }} reveal={over} onUse={use} />)}</div>
        <p id="say" role="status">{G.say}</p>
        <div className="go"><button type="button" className="main" disabled={G.busy || over} onClick={end}>End turn</button><label><input type="checkbox" checked={hint} onChange={e => setHint(e.target.checked)} /> Show the best guess of where the fire is</label></div>
        {over && <Result key={G.seed + G.cam} G={G} onAgain={() => { start(G.cam); top.current.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }} />}
        <section className="about"><h2>What's behind it</h2>
          <p>The planner tries every way to split the points, imagines 32 possible fires that fit what it has seen, plays each one to the end, and picks the split that burns least. It never sees the real fire either.</p>
          <p>I wrote this simulator again from the rules in my <a href="/assets/wildfire-report.pdf">course research report</a> with Vinesh Suravarapu and Manish Mote. It is a separate version, so its scores will not match the report exactly.</p>
        </section>
      </main>
    </div>
  );
}

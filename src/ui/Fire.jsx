import { useEffect, useRef, useState } from 'react';
import { Droplets, Eye, Pause, Play, Map as Guess } from 'lucide-react';
import { useInView, useReducedMotion } from 'motion/react';
import replay from '../data/replay.json';

const LAST = replay.alone.length - 1, burnt = f => [...f].filter(c => c === '1' || c === '2').length;
/** One forest map. Drawn on a canvas so 200 trees cost nothing to update. */
function Map2({ frame }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d'), S = 30; g.clearRect(0, 0, c.width, c.height);
    [...frame].forEach((v, i) => { const half = i >= 100, k = i % 100, x = (k % 10) * S + (half ? 318 : 0) + 2, y = (k / 10 | 0) * S + 2, w = S - 4;
      g.fillStyle = { 0: '#4c9a6b', 1: '#ff6a1f', 2: '#2b2422', 3: '#4c9a6b' }[v]; g.beginPath(); g.roundRect(x, y, w, w, 6); g.fill();
      if (v === '0' || v === '3') { g.fillStyle = '#ffffff38'; g.beginPath(); g.moveTo(x + w / 2, y + 5); g.lineTo(x + w - 6, y + w - 5); g.lineTo(x + 6, y + w - 5); g.fill(); }
      if (v === '1') { g.fillStyle = '#ffd05c'; g.beginPath(); g.arc(x + w / 2, y + w / 2 + 2, 6, 0, 7); g.fill(); }
      if (v === '3') { g.strokeStyle = '#35b3f0'; g.lineWidth = 4; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, w - 4, 5); g.stroke(); } });
  }, [frame]);
  return <canvas ref={ref} width="618" height="300" className="block h-auto w-full" aria-hidden="true" />;
}
export function Replay() {
  const box = useRef(null), seen = useInView(box, { amount: .4 }), calm = useReducedMotion(), [t, setT] = useState(0), [on, setOn] = useState(!calm);
  useEffect(() => { if (!on || !seen) return; const id = setTimeout(() => t < LAST ? setT(t + 1) : setT(0), t === LAST ? 3200 : t ? 170 : 900); return () => clearTimeout(id); }, [on, seen, t]);
  return (
    <div ref={box}>
      <div className="grid gap-5">{[['Nobody acts', replay.alone], ['My planner steps in', replay.planner]].map(([n, f], i) => <figure key={n}><figcaption className="mb-2 flex items-baseline justify-between gap-3 font-bold"><span>{n}</span><span className={`font-show text-3xl leading-none font-normal ${i ? 'text-blue' : 'text-red'}`}>{burnt(f[t])}<span className="ml-1.5 font-sans text-base font-semibold text-mute">of 200 trees lost</span></span></figcaption><Map2 frame={f[t]} /></figure>)}</div>
      <div className="mt-5 flex items-center gap-3.5"><button type="button" onClick={() => setOn(!on)} aria-label={on ? 'Pause the fire' : 'Play the fire'} className="face grid size-12 flex-none place-items-center rounded-2xl shadow-key active:shadow-in">{on ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button><input type="range" min="0" max={LAST} value={t} aria-label="Time" onChange={e => { setOn(false); setT(+e.target.value); }} className="slide" style={{ '--v': t / LAST }} /></div>
    </div>
  );
}
const STEPS = [[Eye, 'Look', 'A drone scans a few trees. It can be wrong.'], [Guess, 'Guess', 'The crew works out where the fire probably is.'], [Droplets, 'Drop', 'Water goes there. Every look means one drop less.']];
export const Steps = () => <ol className="mt-7 grid gap-3.5 sm:grid-cols-3 md:grid-cols-1 xl:grid-cols-3">{STEPS.map(([Icon, n, t]) => <li key={n} className="face flex gap-4 rounded-3xl p-4.5 shadow-up sm:flex-col md:flex-row xl:flex-col"><span className="grid size-12 flex-none place-items-center rounded-2xl bg-linear-to-b from-[#ee4a4e] to-[#c81822] text-white shadow-red"><Icon size={24} aria-hidden="true" /></span><span className="leading-snug"><b className="block text-xl font-extrabold">{n}</b>{t}</span></li>)}</ol>;
export const AVERAGE = replay.average, GAMES = replay.games;

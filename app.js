import { trip } from './logic.js';
import { particles } from './particles.js';
import { PROJECTS } from './content.js';
import { SKILLS } from './resume/data.js';
import { POSTS } from './posts.js';
import { curtain, CRAFT } from './theme.js';
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = t => t * t * (3 - 2 * t);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
const small = () => innerWidth <= 760;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('name').append(...[...'SHASHANK'].map((l, i) => { const s = el('span', l); s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); return s; }));
$('projects').append(...PROJECTS.map(p => {
  const s = el('article', null, 'project'), d = el('div'), acts = el('p', null, 'acts'); s.id = p.id;
  if (p.live) { const a = el('a', p.liveText, 'btn'); a.href = p.live; acts.append(a); }
  if (p.code) { const a = el('a', `${p.name} code`); a.href = p.code; acts.append(a); }
  d.append(el('p', p.kind, 'kind'), el('h2', p.name), el('p', p.what, 'lead'), el('p', p.found, 'found'), el('p', p.tech, 'tech'), acts); s.append(d); return s;
}));
const dots = el('div'); $('jump').append(dots);
dots.append(...PROJECTS.map(p => { const a = el('a'); a.href = '#' + p.id; a.title = p.name; a.setAttribute('aria-label', p.name); return a; }));

// Soft 3D needs WebGL. Without it, the letters stay as text and the shapes fall back to flat dots.
let soft = null; try { if (document.createElement('canvas').getContext('webgl2')) soft = await import('./soft.js'); } catch {}
const form = (canvas, names, o) => { try { if (soft) return soft.balls(canvas, names, o); } catch {} return particles(canvas, names, o); };
let type = null; try { type = soft?.letters($('letters'), 'SHASHANK'); if (type) document.documentElement.classList.add('soft'); } catch {}
const field = form($('field'), PROJECTS.map(p => p.shape), { ink: '#2a5db0', hot: '#d3202b',
  place: (W, H) => small() ? { x: W / 2, y: H * .3, s: Math.min(W * .8, H * .38) } : { x: W * .71, y: H * .52, s: Math.min(W * .4, H * .7) } });
form($('blogfield'), ['rickshaw'], { ink: '#2a5db0', hot: '#f2a71b',
  place: (W, H) => small() ? { x: W / 2, y: H * .56, s: Math.min(W, H) * .74 } : { x: W * .75, y: H * .5, s: Math.min(W * .36, H * .66) } });
document.querySelector('.stage').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); type?.poke(e.clientX - r.left, e.clientY - r.top); });

/* Scroll: camera push, then the project dots re-form */
const letters = [...$('name').children], cards = [...document.querySelectorAll('.project')], open = document.querySelector('.open'), nav = document.querySelector('.nav');
function scroll() {
  const vh = innerHeight, p = clamp(scrollY / (open.offsetHeight - vh)), e = smooth(p), q = smooth(clamp((p - .45) / .35));
  $('front').style.transform = `scale(${1 + e * 1.1})`; $('back').style.transform = `scale(${1 + e * .5})`;
  type?.go(e); letters.forEach((l, i) => l.style.translate = `${(i - 3.5) * e * 15}vw 0`);
  document.querySelectorAll('.credit').forEach(c => { c.style.translate = `0 ${p * 200}px`; c.style.visibility = p > .35 ? 'hidden' : ''; });
  $('shade').style.opacity = smooth(clamp((p - .3) / .5)); $('next').style.opacity = q; $('next').style.transform = `scale(${.8 + q * .2})`;
  nav.classList.toggle('solid', scrollY > vh * .9);
  // hold each shape while its text is pinned, then change as the next one arrives
  let at = 0; cards.forEach((c, i) => { if (i) at += clamp(1 - c.getBoundingClientRect().top / (vh * .85)); });
  field.go(at); const now = Math.round(at);
  [...dots.children].forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
let queued = false;
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; scroll(); }); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); scroll();

/* Wildfire results, from table 6.1 of the report */
const METHODS = ['Hottest cells first', 'Equal split', 'One step ahead', 'Ours, short view', 'Ours, full view', 'If fire were visible'];
const CAMERAS = [
  ['Wide and clear', [100, 34, 6, 6, 5, 3], 'With a clear view, our method and one-step planning tie.'],
  ['Narrow and clear', [100, 74, 73, 70, 64, 2], 'Our average is lowest, but only the gap to hottest-cells-first is statistically clear.'],
  ['Narrow and noisy', [100, 78, 86, 93, 69, 2], 'Our lead over one-step planning is statistically clear here. The lead over an equal split is not.'],
];
$('bars').append(...METHODS.map((m, i) => { const d = el('div', null, i === 4 ? 'ours' : i === 5 ? 'ideal' : ''), t = el('span'); t.append(el('i')); d.append(el('span', m), t, el('b')); return d; }));
const camera = k => {
  [...$('pick').children].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  [...$('bars').children].forEach((d, i) => { const v = CAMERAS[k][1][i]; d.querySelector('i').style.width = v + '%'; d.lastChild.textContent = v; });
  $('burnnote').textContent = CAMERAS[k][2];
};
$('pick').append(...CAMERAS.map(([n], k) => { const b = el('button', n); b.type = 'button'; b.addEventListener('click', () => camera(k)); return b; }));
camera(2);

/* Resume skills, and the switch to the Minecraft theme */
$('chips').append(...SKILLS.slice(0, 9).map(k => { const a = el('a', k); a.href = 'resume.html#' + encodeURIComponent(k); return a; }));
['swap', 'swap2'].forEach(id => $(id).addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); curtain(CRAFT, 'Switching to Minecraft theme', 'minecraft.html'); }));

$('posts').append(...POSTS.map(p => { const a = el('a', null, 'post'); a.href = 'blog.html#' + p.id; a.append(el('b', p.title), p.short); return a; }));

/* The first question: which theme? */
if (document.documentElement.classList.contains('ask')) {
  const gate = $('gate'), rest = [...document.body.children].filter(n => n !== gate && n.tagName !== 'SCRIPT'), keep = v => { try { sessionStorage.theme = v; } catch {} };
  rest.forEach(n => n.inert = true); $('gopro').focus({ preventScroll: true, focusVisible: false });
  $('gopro').onclick = () => { keep('pro'); rest.forEach(n => n.inert = false); gate.classList.add('go'); setTimeout(() => { document.documentElement.classList.remove('ask'); gate.remove(); }, calm ? 0 : 650); };
  $('gocraft').onclick = () => { keep('craft'); curtain(CRAFT, 'Switching to Minecraft theme', 'minecraft.html'); };
} else $('gate').remove();

/* Trip calculator */
const F = ['fare', 'commission', 'pickup', 'distance', 'minutes', 'fuel'], rs = n => (n < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN');
function drawTrip() {
  if (F.some(f => $(f).value === '' || !$(f).checkValidity())) return $('result').replaceChildren(el('p', 'Fill in every box with zero or more. Time needs at least 1 minute, and commission can be at most 100%.'));
  const v = Object.fromEntries(F.map(f => [f, +$(f).value])), r = trip(v), stack = el('div', null, 'stack'), keys = el('div', null, 'keys');
  stack.setAttribute('aria-hidden', 'true');
  for (const [n, a, c] of [['Driver keeps', Math.max(r.net, 0), '#2a5db0'], ['Platform', r.fee, '#d3202b'], ['Fuel', r.fuelCost, '#f2a71b'], ['Wear', r.wear, '#7d8ba3']]) {
    const i = el('i'), k = el('span', `${n} ${rs(a)}`); i.style.cssText = `flex:${a} 0 0;background:${c}`; k.style.setProperty('--c', c); stack.append(i); keys.append(k);
  }
  $('result').replaceChildren(el('strong', r.net < 0 ? `Loses ${rs(-r.net)}` : `Keeps ${rs(r.net)} of ${rs(v.fare)}`), el('span', `${rs(r.perHour)} an hour, before any waiting time`), stack, keys);
}
$('trip').addEventListener('input', drawTrip); $('trip').addEventListener('submit', e => e.preventDefault()); drawTrip();

/* Coding stats */
const stat = (n, text) => { const d = el('div'); d.append(el('strong', n), el('p', text)); return d; };
$('stats').append(stat('400+', 'Coding problems solved'), stat('Specialist', 'My peak rank on Codeforces'), stat('Top 20', 'At the III 5.0 college hackathon'));

/* Photos and panels lean towards the pointer */
if (!calm && matchMedia('(hover: hover)').matches) document.querySelectorAll('.snaps img, #trip, .burn').forEach(n => {
  const k = n.tagName === 'IMG' ? 9 : 2.5;
  n.addEventListener('pointermove', e => { const r = n.getBoundingClientRect(); n.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * k}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * k}deg)`; });
  n.addEventListener('pointerleave', () => { n.style.transform = ''; });
});

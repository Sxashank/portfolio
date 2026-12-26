import { curtain, CRAFT, PRO } from '../theme.js';
import { SKILLS, ENTRIES, FACTS } from './data.js';
const $ = id => document.getElementById(id), el = (t, x, c) => { const n = document.createElement(t); if (x != null) n.textContent = x; if (c) n.className = c; return n; };
let pick = null; const uses = k => ENTRIES.reduce((n, e) => n + e.points.filter(p => p[1].includes(k)).length, 0);
const title = (e, tag) => { const h = el(tag); if (e.href) { const a = el('a', e.title); a.href = e.href; h.append(a); } else h.textContent = e.title; return h; };

$('skills').append(...SKILLS.map(k => { const b = el('button', k); b.type = 'button'; b.append(el('small', uses(k))); b.setAttribute('aria-label', `${k}, ${uses(k)} examples`); b.onclick = () => choose(pick === k ? null : k); return b; }));
const rows = ENTRIES.map(e => {
  const a = el('article'), head = el('div', null, 'head'), ul = el('ul'); head.append(el('p', e.type, 'type'), title(e, 'h2'), el('p', `${e.role}, ${e.when}`, 'when'));
  ul.append(...e.points.map(([t, ks]) => { const li = el('li', t); li.ks = ks; return li; })); a.append(head, ul); return a;
});
const facts = el('dl'); FACTS.forEach(([a, b]) => { const d = el('div'); d.append(el('dt', a), el('dd', b)); facts.append(d); }); $('list').append(...rows, facts);

function choose(k, quiet) {
  pick = k; $('skills').childNodes.forEach(b => b.setAttribute('aria-pressed', b.firstChild.data === k)); let n = 0, places = 0;
  const before = rows.map(r => r.getBoundingClientRect().top);
  rows.forEach(r => { let hit = 0; r.querySelectorAll('li').forEach(li => { const on = !k || li.ks.includes(k); li.classList.toggle('off', !on); li.classList.toggle('on', !!k && on); hit += on; }); r.classList.toggle('none', !hit); r.style.order = k && !hit ? 1 : 0; n += hit; places += hit > 0; });
  facts.style.order = 2; $('count').textContent = k ? `${n} ${n > 1 ? 'examples' : 'example'} of ${k} in ${places} ${places > 1 ? 'places' : 'place'}.` : 'Pick a skill to see where I’ve used it.';
  if (!quiet && !matchMedia('(prefers-reduced-motion: reduce)').matches) rows.forEach((r, i) => { const d = before[i] - r.getBoundingClientRect().top; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); });
  if (!quiet) history.replaceState(null, '', location.pathname + location.search + (k ? '#' + encodeURIComponent(k) : ''));
}

/* The one-page version, which is also what prints and what the PDF is made from */
const P = $('paper'), group = (name, list) => [el('h2', name), ...list.map(e => { const s = el('section'), h = el('div', null, 'line'); const t = title(e, 'h3'); t.append(el('span', ` ${e.role}`)); h.append(t, el('span', e.when)); const ul = el('ul'); ul.append(...e.points.map(p => el('li', p[0]))); s.append(h, ul); return s; })];
const contact = el('p', null, 'contact'); [['saishashankyandra@gmail.com', 'mailto:saishashankyandra@gmail.com'], ['github.com/Sxashank', 'https://github.com/Sxashank'], ['linkedin.com/in/sai-shashank-1485b1322', 'https://www.linkedin.com/in/sai-shashank-1485b1322/'], ['shashanks-portfolio-theta.vercel.app', 'https://shashanks-portfolio-theta.vercel.app']].forEach(([t, h]) => { const a = el('a', t); a.href = h; contact.append(a); });
const dl = facts.cloneNode(true); dl.removeAttribute('style'); const sheet = el('div', null, 'sheet');
sheet.append(el('h1', 'Yandra Sai Shashank'), el('p', 'Backend engineer. Third-year IT student at IIIT Allahabad, looking for a summer 2027 internship.'), contact, ...['Work', 'Project', 'Research'].flatMap(t => group({ Work: 'Experience', Project: 'Projects', Research: 'Research' }[t], ENTRIES.filter(e => e.type === t))), el('h2', 'More'), dl); P.append(sheet);
const view = v => { $('explore').hidden = v === 'paper'; P.hidden = v !== 'paper'; document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view(b.dataset.v); scrollTo(0, 0); });
const start = decodeURIComponent(location.hash.slice(1)); view(start === 'paper' ? 'paper' : 'explore'); choose(SKILLS.includes(start) ? start : null, true);

/* Choose a theme first, unless the link already names one */
const BOOK = ['................', '..dddddddddddd..', '.drrrrrrrrrrrrd.', '.drhhhhhhhhhrrd.', '.drrrrrrrrrrrrd.', '.drrggggggggrrd.', '.drrgyyyyyygrrd.', '.drrgyyyyyygrrd.', '.drrggggggggrrd.', '.drrrrrrrrrrrrd.', '.drrrrrrrrrrrrd.', '.drrrrrrrrrrrrd.', '.dwwwwwwwwwwwwd.', '.dwppppppppppwd.', '..dddddddddddd..', '................'], INK = { d: '#3b1f12', r: '#8f4b2a', h: '#b5673d', g: '#5c2f1a', y: '#f5d565', w: '#e8dcc0', p: '#c4b48e' };
const pen = $('book').getContext('2d'); BOOK.forEach((r, y) => [...r].forEach((c, x) => { if (INK[c]) { pen.fillStyle = INK[c]; pen.fillRect(x, y, 1, 1); } }));
function look(l) {
  $('choose').hidden = !!l; document.body.classList.toggle('asking', !l); document.body.classList.toggle('craft', l === 'craft'); if (!l) return;
  $('look').textContent = l === 'craft' ? 'Professional' : 'Minecraft'; $('look').setAttribute('aria-label', `Switch to the ${$('look').textContent} look`);
  $('look').onclick = () => open(l === 'craft' ? 'pro' : 'craft'); document.querySelector('.top>a').href = l === 'craft' ? 'minecraft.html#resume' : 'index.html#resume';
}
async function open(l) {
  const c = await curtain(l === 'craft' ? CRAFT : PRO, `Opening the ${l === 'craft' ? 'Minecraft' : 'professional'} resume`); look(l); history.replaceState(null, '', `${location.pathname}?look=${l}${location.hash}`); scrollTo(0, 0);
  c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350 }).finished.finally(() => c.remove());
}
document.querySelectorAll('[data-look]').forEach(b => b.onclick = () => open(b.dataset.look));
const asked = new URLSearchParams(location.search).get('look'); look(['pro', 'craft'].includes(asked) ? asked : start === 'paper' ? 'pro' : null);

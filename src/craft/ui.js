// Hotbar, panels, crafting, advancements and sound. Everything in the world is also reachable from here.
import { POSTS } from '../data/posts.js';
import { LAYER as L } from './textures.js';
import { B, BLOCKS, PLOT, G } from './world.js';
import { PROJECTS, LINKS } from '../data/projects.js';
import { curtain, PRO } from '../lib/curtain.js';
const $ = id => document.getElementById(id), el = (t, x, c) => { const n = document.createElement(t); if (x != null) n.textContent = x; if (c) n.className = c; return n; };
const link = (t, href, go) => { const a = el('a', t, go ? 'mc go' : 'mc'); a.href = href; return a; }, btn = (t, fn, c = 'mc') => { const b = el('button', t, c); b.type = 'button'; b.onclick = fn; return b; };
const P = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
const PLACES = [['home', 'Spawn', 'grass_top', 'grass_side'], ['projects', 'Projects', 'planks', 'bricks'], ['research', 'Research', 'log_top', 'char'], ['resume', 'Resume', 'planks', 'books'], ['about', 'About me', 'red', 'red'], ['blog', 'Blog', 'white', 'white'], ['contact', 'Contact', 'obsidian', 'obsidian'], ['craft', 'Crafting table', 'craft_top', 'craft_side']];
const PALETTE = ['grass', 'planks', 'bricks', 'quartz', 'gold', 'glass', 'lamp', 'red'].map(n => B[n]);
const GOALS = { walk: ['First steps', 'Walk around the island'], visit: ['Cartographer', 'Visit all 8 places'], mine: ['Dig in', 'Mine a block'], build: ['Architect', 'Place 10 blocks'], sleep: ['Sweet dreams', 'Sleep to change the time of day'], craft: ['Junior engineer', 'Craft one of my projects'], master: ['Master crafter', 'Craft all 7 projects'], diamond: ['Diamonds!', 'Find the ore in the mountain, behind the library'] };
const TIPS = ['Tip: press the number keys to travel between places.', 'Tip: the crafting table builds my real projects from their real parts.', 'Tip: there are diamonds in the mountain.', 'Tip: sleep to see the island at sunset and at night.'];

const store = { get: k => { try { return JSON.parse(localStorage.getItem('craft-' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('craft-' + k, JSON.stringify(v)); } catch {} } };

export function makeUI(api) {
  const done = new Set(store.get('goals')), seen = new Set(store.get('seen')), made = new Set(store.get('made')); let placed = 0, cur = 'home', open = null, held = 0, times = 0, onfoot = false, nearK = null, quiet = store.get('quiet') || false, steps = 0;
  $('tip').textContent = TIPS[Math.random() * TIPS.length | 0];
  /* Sound: short bursts made on the spot, no audio files */
  let ac; const tone = (f, t, type = 'square', v = .05, at = 0) => { if (quiet) return; ac ??= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t); };
  const crunch = (f, v = .22) => { if (quiet) return; ac ??= new AudioContext(); const n = ac.sampleRate * .16, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(ac.destination); s.start(); };
  const click = () => tone(520, .07);
  const mark = () => { $('xp').style.width = 100 * done.size / Object.keys(GOALS).length + '%'; $('level').textContent = done.size; $('goals').replaceChildren(el('span', 'Advancements', 'long'), el('span', 'Goals', 'short'), `\u00a0${done.size}/${Object.keys(GOALS).length}`); };
  function award(k) { if (done.has(k)) return; done.add(k); store.set('goals', [...done]); mark(); const t = el('div', null, 'toast'); t.append(el('b', 'Advancement made!'), GOALS[k][0]); $('toasts').append(t); setTimeout(() => t.remove(), 4200); [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .09, i * .09)); }

  /* Panels */
  const panel = $('panel');
  function show(nodes, cls = '') { panel.className = cls; panel.replaceChildren(btn('X', close, 'mc x'), ...nodes); panel.querySelector('.x').setAttribute('aria-label', 'Close'); panel.hidden = false; panel.scrollTop = 0; panel.style.animation = 'none'; panel.offsetWidth; panel.style.animation = ''; api.pan(true); }
  function close() { panel.hidden = true; open = null; api.pan(false); if (PLOT[cur]) go('projects'); }
  const acts = (...a) => { const d = el('div', null, 'acts'); d.append(...a); return d; };
  const project = p => { const a = []; if (p.live) a.push(link(p.liveText, p.live, true)); if (p.code) a.push(link('See the code', p.code, !p.live)); const i = PROJECTS.indexOf(p); a.push(btn('Next project', () => go(PROJECTS[(i + 1) % PROJECTS.length].id))); return [el('h2', p.name), el('p', p.kind, 'dim'), el('p', p.what), el('p', p.found), el('p', 'Made with ' + p.tech, 'dim'), acts(...a)]; };
  const BOOK = [
    ['Yandra Sai Shashank', 'Backend engineer, third-year IT student at IIIT Allahabad, class of 2028. CGPA 8.15.', 'Looking for a summer 2027 internship.'],
    ['Adainsys', 'Backend Engineer Intern, June 2026 to now.', 'I build REST APIs in FastAPI and PostgreSQL for an ERP used by finance teams: double-entry accounting, two-person approvals, and keeping each client’s data separate.'],
    ['What I work with', 'Python, C++, Java, JavaScript and SQL.', 'FastAPI, React, Node.js, PostgreSQL, Redis and LanceDB. PyTorch, scikit-learn and Whisper for machine learning.'],
    ['Off the record', '99.567 percentile in JEE Main. 400+ coding problems solved, and Specialist at my peak on Codeforces. Top 20 at the III 5.0 college hackathon.', 'Logistics team at Aporksha, PR team at Effervescence.'] ];
  let page = 0;
  function book() { const [t, ...ps] = BOOK[page], turn = el('div', null, 'turn'), a = btn('Back', () => { page--; crunch(3000, .1); book(); }), b = btn('Next page', () => { page++; crunch(3000, .1); book(); }); a.style.visibility = page ? '' : 'hidden'; b.style.visibility = page < BOOK.length - 1 ? '' : 'hidden'; turn.append(a, el('span', `${page + 1} of ${BOOK.length}`), b); show([el('h2', t), ...ps.map(x => el('p', x)), acts(link('Explore the full resume', '/resume?look=craft', true)), turn], 'book'); }
  const names = [...new Set(PROJECTS.flatMap(p => p.parts))].sort((a, b) => a.localeCompare(b)); let grid = [];
  function bench(msg) {
    const hit = PROJECTS.find(p => p.parts.length === grid.length && p.parts.every(x => grid.includes(x))), slots = el('div', null, 'slots'), out = btn(hit ? 'Take ' + hit.name : '?', () => { if (!hit) return; made.add(hit.id); store.set('made', [...made]); grid = []; award('craft'); if (made.size === PROJECTS.length) award('master'); go(hit.id); }, 'slot out' + (hit ? ' ok' : '')); out.disabled = !hit;
    for (let i = 0; i < 9; i++) { const s = btn(grid[i] || '', () => { if (grid[i]) { grid.splice(i, 1); click(); bench(); } }, 'slot'); s.setAttribute('aria-label', grid[i] ? 'Remove ' + grid[i] : 'Empty slot'); s.disabled = !grid[i]; slots.append(s); }
    const b = el('div', null, 'bench'); b.append(slots, el('span', '→'), out); const parts = el('div', null, 'parts'); parts.append(...names.map(n => { const x = btn(n, () => { if (grid.length < 9) grid.push(n); crunch(1400, .12); bench(); }); x.disabled = grid.includes(n); if (x.disabled) x.style.opacity = .45; return x; }));
    const todo = PROJECTS.filter(p => !made.has(p.id)), hint = msg || (hit ? 'That works. Take it.' : todo.length ? `Every project takes 3 parts. Not sure? ${todo[0].name} needs ${todo[0].parts.join(', ')}.` : 'You have crafted everything I have built so far.');
    const at = panel.scrollTop, was = open === 'craft' && !panel.hidden; show([el('h2', 'Craft a project'), el('p', hint), b, parts, acts(btn('Clear the table', () => { grid = []; bench(); }))]); if (was) { panel.style.animation = 'none'; panel.scrollTop = at; }
  }
  const read = p => { click(); show([el('h2', p.title), el('p', p.date, 'dim'), ...p.body.map(t => t.startsWith('## ') ? el('h3', t.slice(3)) : el('p', t)), acts(btn('Back to the notice board', () => info('blog')))]); };
  const PANELS = {
    projects: () => { const a = acts(...PROJECTS.map(p => btn(p.name, () => go(p.id)))); return [el('h2', 'Seven builds'), el('p', 'Each building is a real project. Click one to go inside the details.'), a]; },
    research: () => { const bars = el('div', null, 'bars'); bars.append(...[['Hottest first', 100], ['Equal split', 78], ['One step ahead', 86], ['Our planner', 69, 'me']].map(([n, v, c]) => { const d = el('div', null, c), s = el('span'), i = el('i'); i.style.width = v + '%'; s.append(i); d.append(el('span', n), s, el('b', v)); return d; })); return [el('h2', 'Fighting a fire you can’t fully see'), el('p', 'Two forests, one budget. Every flight spent looking for fire is water not dropped. With two teammates, I studied when a central planner is worth it.'), el('p', 'Cells burned with a narrow, noisy camera, average of 40 runs. Lower is better.', 'dim'), bars, acts(link('Read the report', '/assets/wildfire-report.pdf', true), link('Play Fire Line', '/fire-line'))]; },
    resume: () => (book(), null),
    about: () => [el('h2', 'Hi, I’m Sai Shashank'), el('p', 'I’m in my third year of IT at IIIT Allahabad. I spend most of it on backends, and Minecraft is my favourite game, which is why you’re standing in this.'), el('p', 'On campus I’m part of the logistics team for Aporksha and the PR team for Effervescence. I’m also starting a video series about my road to a tech internship.'), acts(link('Follow on Instagram', LINKS.instagram, true))],
    blog: () => [el('h2', 'Notice board'), ...POSTS.flatMap(p => [el('h3', p.title), el('p', p.short), acts(btn('Read', () => read(p)))]), el('h3', 'Who really wins in India’s gig economy?'), el('p', 'Five platforms compared, and what a driver keeps after costs.'), acts(link('Read the case study', '/assets/gig-economy-case-study.pdf', true))],
    contact: () => [el('h2', 'Got an internship or a hard data problem?'), el('p', 'Step through and say hello.'), acts(link('Email me', LINKS.email, true), link('GitHub', LINKS.github), link('LinkedIn', LINKS.linkedin), link('Instagram', LINKS.instagram)), acts(btn('Back to the professional theme', leave))],
    craft: () => (bench(), null),
  };
  function go(k) { if (onfoot) { api.walk(false); foot(false); } cur = k; click(); api.fly(k); info(k); if (PLACES.some(p => p[0] === k)) { seen.add(k); store.set('seen', [...seen]); if (seen.size === PLACES.length) setTimeout(() => award('visit'), 1600); } bar(); $('held').textContent = P[k]?.name || PLACES.find(p => p[0] === k)[1]; }
  function info(k) { const wait = open === k || !panel.hidden ? 0 : api.calm ? 0 : 700; open = k; if (k === 'home') { panel.hidden = true; api.pan(false); return; } panel.hidden = true; if (k === 'projects' && matchMedia('(max-width:900px)').matches) { api.pan(false); return; } if (k === 'projects') { api.pan(false); return; } api.pan(true); setTimeout(() => { if (open !== k) return; const n = P[k] ? project(P[k]) : PANELS[k](); if (n) show(n); }, wait); }

  /* Hotbar: places on tour, blocks on foot */
  const icons = {}; const pic = (a, b) => { const c = api.icon(api.A, L[a], L[b], 96); c.setAttribute('aria-hidden', 'true'); return c; };
  function bar() {
    const items = onfoot ? PALETTE.map((id, i) => { const b = btn(null, () => { held = i; bar(); }, ''); b.append(api.icon(api.A, BLOCKS[id].f[0], BLOCKS[id].f[1], 96)); b.setAttribute('aria-label', BLOCKS[id].n); b.setAttribute('aria-pressed', i === held); return b; })
      : PLACES.map(([k, n, a, c]) => { const b = btn(null, () => go(k), ''); b.append(icons[k] ??= pic(a, c)); b.title = n; b.setAttribute('aria-label', n); b.onpointerenter = b.onfocus = () => $('held').textContent = n; if (k === cur || k === 'projects' && P[cur]) b.setAttribute('aria-current', 'true'); return b; });
    items.forEach((b, i) => b.append(Object.assign(el('small', i + 1), { ariaHidden: 'true' }))); $('hotbar').replaceChildren(...items); $('hotbar').setAttribute('aria-label', onfoot ? 'Blocks to place' : 'Places'); if (onfoot) $('held').textContent = BLOCKS[PALETTE[held]].n;
  }
  function foot(on) { onfoot = on; $('walk').textContent = on ? 'Stop walking' : 'Walk around'; $('cross').hidden = !on; $('labels').hidden = on; $('near').hidden = true; nearK = null; $('pad').hidden = !(on && api.touch); bar(); }
  $('walk').onclick = () => { const on = !onfoot; panel.hidden = true; open = null; api.pan(false); api.walk(on); foot(on); $('walk').blur(); if (on) { $('held').textContent = api.touch ? 'Drag to look. Tap to mine.' : 'WASD to walk, space to jump, click to mine, right-click to place'; } };
  $('sleep').onclick = () => { times++; const n = api.setTime(times); $('held').textContent = n; [392, 330, 262].forEach((f, i) => tone(f, .4, 'sine', .08, i * .16)); award('sleep'); };
  $('goals').onclick = () => { click(); if (open === 'goals') return close(); open = 'goals'; show([el('h2', 'Advancements'), ...Object.entries(GOALS).map(([k, [n, d]]) => { const g = el('div', null, 'goal' + (done.has(k) ? ' ok' : '')), t = el('div'); t.append(el('b', n + (done.has(k) ? ' (done)' : '')), d); g.append(el('i'), t); return g; }), el('p', $('credit').textContent, 'dim')]); };
  const snd = () => { $('sound').replaceChildren('Sound', el('span', quiet ? '\u00a0off' : '\u00a0on', 'long')); $('sound').setAttribute('aria-pressed', !quiet); }; $('sound').onclick = () => { quiet = !quiet; store.set('quiet', quiet); snd(); click(); };
  const leave = e => { e?.preventDefault?.(); document.exitPointerLock?.(); curtain(PRO, 'Switching to professional theme', '/'); }; $('back').onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; leave(e); };

  /* Labels floating over the project buildings */
  const tags = PROJECTS.map(p => { const b = btn(p.name, () => go(p.id), ''); $('labels').append(b); const [x, z] = PLOT[p.id]; return { b, at: [x + .5, G + { rewind: 13, fireline: 18, ids: 14, meenmora: 13, meeting: 12, vault: 10, civic: 8 }[p.id], z] }; });

  /* Keys and touch pad */
  const MAP = { KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd', Space: 'jump', ShiftLeft: 'run' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const n = +e.key;
    if (onfoot) { if (MAP[e.code]) { api.press(MAP[e.code], 1); e.preventDefault(); } else if (n >= 1 && n <= 8) { held = n - 1; bar(); } else if (e.code === 'KeyE' && nearK) go(nearK); else if (e.code === 'KeyQ') $('walk').click(); return; }
    if (n >= 1 && n <= 8) go(PLACES[n - 1][0]); else if (e.key === 'Escape' && !panel.hidden) close(); else if (['ArrowRight', 'ArrowLeft'].includes(e.key) && !e.target.closest('#panel')) tour(e.key === 'ArrowRight' ? 1 : -1);
  });
  addEventListener('keyup', e => MAP[e.code] && api.press(MAP[e.code], 0)); addEventListener('blur', () => Object.values(MAP).forEach(k => api.press(k, 0)));
  addEventListener('hashchange', () => { const k = location.hash.slice(1); if (k !== cur && (P[k] || PLACES.some(p => p[0] === k))) go(k); });
  const tour = d => { const i = PLACES.findIndex(p => p[0] === (P[cur] ? 'projects' : cur)); go(PLACES[(i + d + PLACES.length) % PLACES.length][0]); };
  if (api.touch) for (const [t, k] of [['Up', 'w'], ['Left', 'a'], ['Down', 's'], ['Right', 'd'], ['Jump', 'jump'], ['Place', 0], ['Mine', 1]]) { const b = el('button', t, t.toLowerCase()); b.type = 'button'; if (typeof k === 'string') { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); api.press(k, 1); }; b.onpointerup = b.onpointercancel = () => api.press(k, 0); } else b.onclick = () => hand(k ? 0 : 2); $('pad').append(b); }
  function hand(button) { if (button === 2) { if (api.place(PALETTE[held])) { crunch(900); if (++placed === 10) award('build'); } } else if (button === 0) { const id = api.mine(); if (id) { crunch([B.stone, B.cobble, B.gold, B.iron, B.diamond, B.obsidian, B.quartz].includes(id) ? 2600 : 1100); award('mine'); if (id === B.diamond) award('diamond'); } } }

  mark(); snd(); bar(); $('held').textContent = 'Spawn';

  /* Upright phones get one tip about turning sideways. Closing it, or turning, puts it away for good. */
  const tip = $('turn'), tall = matchMedia('(orientation:portrait)'), putAway = () => { tip.hidden = true; store.set('turned', true); };
  if (!store.get('turned')) {
    const turnIt = async () => { const late = new Promise((_, no) => setTimeout(no, 2500)), turn = async () => { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); }; try { await Promise.race([turn(), late]); } catch { if (document.fullscreenElement) document.exitFullscreen(); $('turntext').textContent = 'Your browser can’t turn it for you. Turn the phone by hand, and switch off rotation lock if nothing happens.'; turner.remove(); } };
    const turner = btn('Turn it for me', turnIt, 'mc go'), can = document.fullscreenEnabled && screen.orientation?.lock;
    tip.querySelector('.acts').append(...(can ? [turner] : []), btn('Stay upright', putAway)); tip.hidden = false; tall.addEventListener('change', () => { if (!tall.matches) putAway(); });
  }
  return { open: go, tour, hand, scroll: d => { held = (held + d + 8) % 8; bar(); }, walked: () => { if (++steps > 40) award('walk'); },
    near: k => { if (k === nearK) return; nearK = k; $('near').hidden = !k; if (k) { const n = P[k]?.name || PLACES.find(p => p[0] === k)[1]; $('near').replaceChildren(api.touch ? btn('Open ' + n, () => go(k)) : `Press E to open ${n}`); } },
    // Tags stay on screen and clear of the buttons
    labels: project2d => {
      const on = cur === 'projects' && !onfoot && open !== 'goals';
      for (const t of tags) {
        const p = on && project2d(t.at); t.b.style.visibility = p ? '' : 'hidden'; if (!p) continue;
        const w = t.b.offsetWidth / 2 + 4, x = Math.min(innerWidth - w, Math.max(w, p[0])), y = Math.max(p[1], 62 + t.b.offsetHeight);
        t.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
      }
    },
    ready: () => { $('ui').hidden = false; $('load').classList.add('gone'); setTimeout(() => $('load').remove(), 900); const k = location.hash.slice(1); if (k && (P[k] || PLACES.some(p => p[0] === k))) go(k); else { seen.add('home'); store.set('seen', [...seen]); } } };
}

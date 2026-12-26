import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import { AudioLines, Bike, Building2, Flame, Radar, StickyNote, Trees, Vault } from 'lucide-react';
import { ENTRIES, FACTS, SKILLS, SUMMARY } from '../data/resume.js';
import { CRAFT, PRO, curtain } from '../lib/curtain.js';
import './resume.css';

const uses = k => ENTRIES.reduce((n, e) => n + e.points.filter(p => p[1].includes(k)).length, 0), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const Title = ({ e }) => e.href ? <a href={e.href}>{e.title}</a> : e.title;
const LOOK = { Adainsys: [Building2, '#2a5db0'], 'Fire Line': [Flame, '#d3202b'], Meenmora: [StickyNote, '#c98208'], 'AI Meeting Assistant': [AudioLines, '#2a5db0'], 'NetOps IDS': [Radar, '#16233c'], SecureVault: [Vault, '#2f7a5b'] }, icon = e => LOOK[e.title] || (e.title.startsWith('When') ? [Trees, '#2f7a5b'] : [Bike, '#c98208']);
const BIG = { Adainsys: [['25+', 'APIs'], ['10+', 'ERP modules'], ['30%', 'faster responses'], ['20+', 'pull requests']], 'NetOps IDS': [['99%', 'accurate overall'], ['565,576', 'test flows']], 'When Does Central Coordination Pay Off?': [['17', 'fewer cells burned'], ['6', 'methods compared']] };
/** Makes the figures in a sentence stand out. */
const Figures = ({ t }) => t.split(/(\b\d[\d,.]*\d?(?:\+|%)?(?=[\s.,]))/).map((x, i) => i % 2 && !/^20\d\d$/.test(x) ? <b key={i}>{x}</b> : x);
const Facts = () => <dl>{FACTS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>;

const BOOK = ['................', '..dddddddddddd..', '.drrrrrrrrrrrrd.', '.drhhhhhhhhhrrd.', '.drrrrrrrrrrrrd.', '.drrggggggggrrd.', '.drrgyyyyyygrrd.', '.drrgyyyyyygrrd.', '.drrggggggggrrd.', '.drrrrrrrrrrrrd.', '.drrrrrrrrrrrrd.', '.drrrrrrrrrrrrd.', '.dwwwwwwwwwwwwd.', '.dwppppppppppwd.', '..dddddddddddd..', '................'], INK = { d: '#3b1f12', r: '#8f4b2a', h: '#b5673d', g: '#5c2f1a', y: '#f5d565', w: '#e8dcc0', p: '#c4b48e' };
function Choose({ onPick }) {
  return (
    <section id="choose" aria-labelledby="ask">
      <h1 id="ask">Which resume do you want to open?</h1>
      <div className="doors">
        <button type="button" className="door pro" onClick={() => onPick('pro')}><span className="art" aria-hidden="true"><i /><i /><i /></span><b>Professional</b><span>Clean and quick to read</span></button>
        <button type="button" className="door craft" onClick={() => onPick('craft')}><svg className="art" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">{BOOK.flatMap((r, y) => [...r].map((c, x) => INK[c] && <rect key={x + '-' + y} x={x} y={y} width="1" height="1" fill={INK[c]} />))}</svg><b>Minecraft</b><span>Same facts, written in a book</span></button>
      </div>
      <a href="/#resume" className="back">Back</a>
    </section>
  );
}

const Intro = () => (
  <section className="intro">
    <img src="/assets/face.webp" alt="Sai Shashank smiling in glasses and a white polo" />
    <div><p className="type">Professional summary</p><h2>{SUMMARY.head}</h2><p>{SUMMARY.body}</p>
      <ul>{[['Based in', 'Prayagraj, India'], ['Studying', 'B.Tech IT, CGPA 8.15'], ['Looking for', 'Summer 2027 internship']].map(([a, b]) => <li key={a}><span>{a}</span><b>{b}</b></li>)}</ul></div>
  </section>
);

function Explore({ pick, setPick }) {
  const hits = e => e.points.filter(p => !pick || p[1].includes(pick)).length, places = ENTRIES.filter(hits).length, order = pick ? [...ENTRIES].sort((a, b) => !hits(a) - !hits(b)) : ENTRIES;
  return (
    <main id="explore">
      <Intro />
      <aside>
        <h1>What do you need built?</h1>
        <p id="count" role="status">{pick ? `${many(uses(pick), 'example')} of ${pick} in ${many(places, 'place')}.` : 'Pick a skill to see where I’ve used it.'}</p>
        <div id="skills" role="group" aria-label="Skills">{SKILLS.map(k => <button key={k} type="button" aria-pressed={pick === k} aria-label={`${k}, ${many(uses(k), 'example')}`} onClick={() => setPick(pick === k ? null : k)}>{k}<small>{uses(k)}</small></button>)}</div>
        <p className="acts"><a className="btn" href="/assets/Sai-Shashank-Resume.pdf" download>Download PDF</a><a href="mailto:saishashankyandra@gmail.com">Email me</a></p>
      </aside>
      <div id="list">
        {order.map(e => <motion.article layout="position" transition={{ duration: .5, ease: [.16, 1, .3, 1] }} key={e.title} className={hits(e) ? '' : 'none'}>{(([Icon, c]) => <i className="emblem" style={{ background: c }} aria-hidden="true"><Icon size={26} /></i>)(icon(e))}<div className="head"><p className="type">{e.type}</p><h2><Title e={e} /></h2><p className="when">{e.role}, {e.when}</p></div>{BIG[e.title] && <dl className="big">{BIG[e.title].map(([n, t]) => <div key={t}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>}<ul>{e.points.map(([t, ks]) => <li key={t} className={!pick ? '' : ks.includes(pick) ? 'on' : 'off'}><Figures t={t} /></li>)}</ul></motion.article>)}
        <Facts />
      </div>
    </main>
  );
}

const CONTACT = [['saishashankyandra@gmail.com', 'mailto:saishashankyandra@gmail.com'], ['github.com/Sxashank', 'https://github.com/Sxashank'], ['linkedin.com/in/sai-shashank-1485b1322', 'https://www.linkedin.com/in/sai-shashank-1485b1322/'], ['shashanks-portfolio-theta.vercel.app', 'https://shashanks-portfolio-theta.vercel.app']];
/* The one-page version, which is also what prints and what the PDF is made from */
const Paper = ({ hidden }) => (
  <main id="paper" hidden={hidden}><div className="sheet">
    <h1>Yandra Sai Shashank</h1><p>{SUMMARY.paper}</p>
    <p className="contact">{CONTACT.map(([t, h]) => <a key={t} href={h}>{t}</a>)}</p>
    {[['Work', 'Experience'], ['Project', 'Projects'], ['Research', 'Research']].map(([type, name]) => <div key={type}><h2>{name}</h2>{ENTRIES.filter(e => e.type === type).map(e => <section key={e.title}><div className="line"><h3><Title e={e} /><span> {e.role}</span></h3><span>{e.when}</span></div><ul>{e.points.map(([t]) => <li key={t}>{t}</li>)}</ul></section>)}</div>)}
    <h2>More</h2><Facts />
  </div></main>
);

export default function Resume() {
  const [q, setQ] = useSearchParams(), look = ['pro', 'craft'].includes(q.get('look')) ? q.get('look') : q.get('view') === 'paper' ? 'pro' : null, skill = SKILLS.includes(q.get('skill')) ? q.get('skill') : null, paper = q.get('view') === 'paper', cover = useRef(null);
  const put = (k, v) => setQ(o => { const n = new URLSearchParams(o); v ? n.set(k, v) : n.delete(k); return n; }, { replace: true, preventScrollReset: true });
  const open = async l => { cover.current = await curtain(l === 'craft' ? CRAFT : PRO, `Opening the ${l === 'craft' ? 'Minecraft' : 'professional'} resume`); put('look', l); scrollTo(0, 0); const c = cover.current; c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350 }).finished.finally(() => c.remove()); };
  useEffect(() => () => cover.current?.remove(), []);
  return (
    <div className={`cv ${look || ''}`}>
      {!look ? <Choose onPick={open} /> : <>
        <header className="top"><a href={look === 'craft' ? '/minecraft#resume' : '/#resume'}>Back</a><div className="view" role="group" aria-label="View"><button type="button" aria-pressed={!paper} onClick={() => put('view', null)}>Explore</button><button type="button" aria-pressed={paper} onClick={() => put('view', 'paper')}>One page</button></div><button type="button" className="look" onClick={() => open(look === 'craft' ? 'pro' : 'craft')} aria-label={`Switch to the ${look === 'craft' ? 'professional' : 'Minecraft'} look`}>{look === 'craft' ? 'Professional' : 'Minecraft'}</button></header>
        {!paper && <Explore pick={skill} setPick={k => put('skill', k)} />}
        <Paper hidden={!paper} />
      </>}
    </div>
  );
}

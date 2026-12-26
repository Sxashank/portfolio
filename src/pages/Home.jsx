import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { LINKS, PROJECTS } from '../data/projects.js';
import { POSTS } from '../data/posts.js';
import { MODULES, SKILLS } from '../data/resume.js';
import { trip } from '../lib/logic.js';
import { Btn, Go, More, Rise, Row, Scene, Small, Tilt, toMinecraft } from '../ui/kit.jsx';
import Summary from '../ui/Summary.jsx';
import { AVERAGE, GAMES, Replay, Steps } from '../ui/Fire.jsx';
import font from '../data/anton.json';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = t => t * t * (3 - 2 * t), phone = () => innerWidth < 768;
const Block = ({ className = '' }) => <i aria-hidden="true" className={`block size-7 rounded-sm bg-[linear-gradient(#6ba342_0_32%,#0000_0),conic-gradient(#8a6547_25%,#6d4d34_0_50%,#59402b_0_75%,#7d5a3e_0)] bg-[length:100%_100%,14px_14px] shadow-sm ${className}`} />;

/* The first question: which theme? */
function Gate({ onPro }) {
  const first = useRef(null), side = 'group relative overflow-hidden text-left text-white focus-visible:outline-5 focus-visible:-outline-offset-10 focus-visible:outline-white', move = { duration: .7, ease: [.7, 0, .2, 1] };
  useEffect(() => { first.current.focus({ preventScroll: true, focusVisible: false }); document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = ''; }; }, []);
  const face = (img, name, text, lift = '') => <><img src={img} alt="" className="absolute inset-0 size-full object-cover transition duration-700 ease-out group-hover:scale-106 group-focus-visible:scale-106" /><span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#0b1a36dd] to-transparent" /><span className={`absolute bottom-[clamp(20px,5vh,54px)] left-[clamp(20px,3.4vw,56px)] text-[clamp(17px,1.4vw,21px)] font-semibold ${lift}`}><b className="mb-1.5 block font-show text-[clamp(42px,5.4vw,86px)] leading-none font-normal uppercase">{name}</b>{text}</span></>;
  return (
    <motion.section role="dialog" aria-modal="true" aria-labelledby="gate" className="fixed inset-0 z-40 grid grid-rows-2 md:grid-cols-2 md:grid-rows-1">
      <motion.h2 id="gate" exit={{ opacity: 0 }} transition={{ duration: .2 }} className="face absolute top-1/2 left-1/2 z-2 w-max max-w-[calc(100vw-24px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl px-7.5 max-md:max-w-80 pt-3.5 pb-4 text-center text-[clamp(23px,2.7vw,40px)] leading-tight font-black tracking-tight shadow-[var(--shadow-key),0_20px_40px_-10px_#000a] md:top-[clamp(20px,5vh,54px)] md:translate-y-0">How do you want to look around?</motion.h2>
      <motion.button ref={first} type="button" className={side} exit={phone() ? { y: '-101%' } : { x: '-101%' }} transition={move} onClick={onPro}>{face('/assets/theme-pro.webp', 'Professional', 'Quick to read', 'max-md:bottom-16!')}</motion.button>
      <motion.button type="button" className={side} exit={phone() ? { y: '101%' } : { x: '101%' }} transition={move} onClick={toMinecraft}>{face('/assets/theme-craft.webp', 'Minecraft', 'Walk around and explore')}</motion.button>
    </motion.section>
  );
}

function Nav() {
  const a = 'py-2.5 hover:text-red';
  return (
    <header className="face fixed inset-x-[max(2.4vw,8px)] top-2 z-20 flex items-center justify-between gap-5 rounded-[20px] py-1 pr-1.5 pl-4 text-base max-[350px]:pl-3 max-[350px]:text-sm font-semibold shadow-up md:top-3 md:pl-5.5 md:text-lg">
      <a href="#top" className={`${a} font-extrabold whitespace-nowrap max-lg:hidden`}>Sai Shashank</a>
      <nav aria-label="Sections" className="flex w-full items-center justify-between gap-[clamp(10px,2.1vw,30px)] lg:w-auto">
        <a className={a} href="#work">Projects</a><a className={a} href="#research">Research</a><a className={`${a} max-lg:hidden`} href="#blog">Blog</a><Go className={a} to="/resume">Resume</Go><a className={a} href="#about">About</a><a className={`${a} max-lg:hidden`} href="#contact">Contact</a>
        <a href="/minecraft" onClick={toMinecraft} aria-label="Switch to Minecraft theme" className="face flex items-center gap-2 rounded-[14px] p-1.5 shadow-key transition hover:-translate-y-px active:translate-y-0.5 active:shadow-in lg:pr-4"><Block /><span className="hidden lg:inline">Minecraft</span></a>
      </nav>
    </header>
  );
}

const view = 'absolute inset-0 size-full object-cover object-[78%_35.5%] origin-[70%_48%] md:origin-[74%_62%]';
function Hero() {
  const box = useRef(null), type = useRef(null), [flat, setFlat] = useState(false), { scrollYProgress: p } = useScroll({ target: box, offset: ['start start', 'end end'] });
  const e = useTransform(p, smooth), front = useTransform(e, v => 1 + v * 1.1), back = useTransform(e, v => 1 + v * .5), shade = useTransform(p, v => smooth(clamp((v - .3) / .5))), next = useTransform(p, v => smooth(clamp((v - .45) / .35))), nextScale = useTransform(next, v => .8 + v * .2), sink = useTransform(p, v => v * 200), credits = useTransform(p, [.25, .35], [1, 0]);
  useMotionValueEvent(e, 'change', v => type.current?.go(v));
  const load = c => import('../three/letters.js').then(m => m.letters(c, 'SHASHANK', font, { color: '#f6f3ec', depth: .16, bevel: .014, fill: .91, rows: (W, H) => W < H * .8 ? 2 : 1, tall: .5, top: (W, H) => W < H * .8 ? .275 : .325 }));
  const poke = ev => { const r = ev.currentTarget.getBoundingClientRect(); type.current?.poke(ev.clientX - r.left, ev.clientY - r.top); };
  const credit = 'absolute left-[max(5vw,18px)] m-0 leading-snug text-white', strong = 'block text-[clamp(20px,2vw,30px)] leading-tight font-extrabold tracking-tight';
  return (
    <section id="top" ref={box} className="relative h-[210vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#4a78c4]" onClick={poke}>
        <motion.img style={{ scale: back }} className={view} src="/assets/hero.webp" width="1171" height="2083" fetchPriority="high" alt="Sai Shashank in a scarf, looking out at snowy mountains" />
        <h1 className={`absolute inset-x-0 top-[17svh] text-center font-show text-[21vw] leading-none text-[#f6f3ec] uppercase ${flat ? '' : 'sr-only'}`}>Shashank</h1>
        <Scene className="absolute inset-0" load={load} onReady={s => { type.current = s; if (!s) setFlat(true); else s.go(e.get()); }} />
        <motion.img style={{ scale: front }} className={view} src="/assets/hero-front.webp" width="1171" height="2083" alt="" />
        <div className="absolute inset-0 top-[58%] bg-linear-to-t from-[#0b1a36e6] to-transparent md:top-[40%] md:bg-[radial-gradient(ellipse_62%_100%_at_12%_100%,#0b1a36e6,#0b1a3600)]" />
        <motion.p style={{ y: sink, opacity: credits }} className={`${credit} bottom-[calc(4svh+62px)] md:bottom-[calc(7svh+78px)]`}><b className={strong}>Yandra Sai Shashank</b>Backend engineer</motion.p>
        <motion.p style={{ y: sink, opacity: credits }} className={`${credit} bottom-[4svh] md:bottom-[7svh]`}><b className={strong}>IIIT Allahabad, 2028</b>Open to summer 2027 internships</motion.p>
        <motion.div style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-snow" />
        <motion.p style={{ opacity: next, scale: nextScale }} className="pointer-events-none absolute inset-0 grid place-content-center px-[5vw] text-center font-show text-[clamp(50px,9.4vw,160px)] leading-[1.02] uppercase">Nice to meet you</motion.p>
      </div>
    </section>
  );
}

function Work() {
  const field = useRef(null), cards = useRef([]), at = useRef(0), [now, setNow] = useState(0), { scrollY } = useScroll();
  const read = () => { const vh = innerHeight; let n = 0; cards.current.forEach((c, i) => { if (i && c) n += clamp(1 - c.getBoundingClientRect().top / (vh * .85)); }); at.current = n; field.current?.go(n); setNow(Math.round(n)); };
  useMotionValueEvent(scrollY, 'change', read);
  const load = c => import('../three/objects.js').then(m => m.objects(c, PROJECTS.map(p => p.shape), { place: (W, H) => phone() ? { x: W / 2, y: H * .33, s: Math.min(W * .8, H * .38) } : { x: W * .72, y: H * .53, s: Math.min(W * .4, H * .7) } }));
  return (
    <section id="work" className="relative overflow-clip">
      <Scene className="sticky top-0 -mb-[100svh] h-svh" load={load} onReady={s => { field.current = s; read(); }} />
      <nav aria-label="Jump to a project" className="pointer-events-none sticky top-0 z-6 -mb-[100svh] hidden h-svh flex-col items-end justify-center pr-[max(1vw,6px)] md:flex">
        {PROJECTS.map((p, i) => <a key={p.id} href={'#' + p.id} aria-label={p.name} title={p.name} aria-current={now === i || undefined} className="group pointer-events-auto grid h-9.5 w-11 place-items-center"><i className="size-4 rounded-full bg-well shadow-in transition group-aria-[current]:scale-125 group-aria-[current]:bg-[radial-gradient(circle_at_35%_30%,#ff8d88,#d3202b_60%)] group-aria-[current]:shadow-[0_5px_8px_-2px_#c8182299]" /></a>)}
      </nav>
      {PROJECTS.map((p, i) => (
        <article key={p.id} id={p.id} ref={el => { cards.current[i] = el; }} className="pointer-events-none relative flex scroll-mt-[-60px] items-start px-2.5 pt-[60svh] pb-6.5 md:block md:min-h-[125svh] md:scroll-mt-[-86px] md:px-[max(5vw,18px)] md:py-0">
          <div className="face pointer-events-auto w-full rounded-[28px] px-5.5 pt-5 pb-6 shadow-up md:pointer-events-none md:sticky md:top-0 md:flex md:min-h-svh md:w-[min(46vw,660px)] md:flex-col md:justify-center md:bg-none md:p-0 md:pt-16 md:shadow-none">
            <h2 className="font-show text-[clamp(46px,min(8.2vw,24svh),190px)] leading-[.98] uppercase">{p.name}</h2>
            <p className="mt-3 max-w-[22em] text-[clamp(20px,2vw,42px)] leading-snug font-semibold text-balance md:mt-6">{p.line}</p>
            <p className="mt-3 text-base text-mute md:mt-4">{p.tech}</p>
            <Row className="mt-5! md:pointer-events-auto">{p.live && <Btn to={p.live}>{p.liveText}</Btn>}{p.code && <Btn to={p.code}>See the code</Btn>}</Row>
          </div>
        </article>
      ))}
    </section>
  );
}

/* Wildfire results, from table 6.1 of the report */
const METHODS = ['Hottest cells first', 'Equal split', 'One step ahead', 'Ours, short view', 'Ours, full view', 'If fire were visible'];
const CAMERAS = [
  ['Wide and clear', [100, 34, 6, 6, 5, 3], 'With a clear view, our method and one-step planning tie.'],
  ['Narrow and clear', [100, 74, 73, 70, 64, 2], 'Our average is lowest, but only the gap to hottest-cells-first is statistically clear.'],
  ['Narrow and noisy', [100, 78, 86, 93, 69, 2], 'Our lead over one-step planning is statistically clear here. The lead over an equal split is not.'],
];
const PANEL = 'face -mx-1.5 rounded-[28px] p-[clamp(20px,2.8vw,40px)] shadow-up md:mx-0', TWO = 'mt-8.5 grid items-start gap-[clamp(32px,6vw,90px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]', P = 'mt-4.5 max-w-[58ch]';
function Research() {
  const [k, setK] = useState(2), [, values, note] = CAMERAS[k];
  return (
    <section id="research" className="band">
      <h2 className="h-xl max-w-[16em]">How do you fight a wildfire you can't fully see?</h2>
      <div className={TWO}>
        <Rise>
          <p className="lead max-w-[58ch]">You split a small budget: some of it on looking, the rest on water. My planner imagines how the fire could spread, plays each future to the end, and picks the split that loses the fewest trees.</p>
          <Steps />
          <Small>The replay is one ordinary fire from my simulator, with a clear camera. Over {GAMES} such fires, {AVERAGE[0]} trees were lost on average with nobody acting, and {AVERAGE[1]} with the planner.</Small>
        </Rise>
        <Tilt className={PANEL} by={1.5}><Replay /></Tilt>
      </div>
      <div className={`${TWO} mt-[clamp(56px,7vw,110px)]!`}>
        <Rise>
          <h3 className="h-md">When is a central planner worth it?</h3>
          <p className="mt-6 flex items-end gap-5"><b className="font-show text-[clamp(96px,12vw,190px)] leading-[.86] font-normal text-red">17</b><span className="lead max-w-[13em] pb-2">fewer cells burned on average, when the camera is narrow and noisy</span></p>
          <p className={P}>That's against planning one step at a time, over our 40 runs. With a wide, clear camera the two tie, so the extra planning buys nothing.</p>
          <Row><Btn to="/fire-line">Try to beat the planner</Btn><More to="/assets/wildfire-report.pdf">Read the report (PDF)</More></Row>
          <Small>“When Does Central Coordination Pay Off?” Course research with Vinesh Suravarapu and Manish Mote, IIIT Allahabad, November 2026. Two 10 by 10 grids, 40 paired runs per camera. The 95% range on that 17 is 2 to 31.</Small>
        </Rise>
        <Tilt className={PANEL}>
          <h3 className="h-md">Cells burned, on average</h3>
          <div role="group" aria-label="Camera quality" className="mt-5 mb-6.5 flex flex-wrap gap-1.5 rounded-[18px] bg-well p-1.5 shadow-in">{CAMERAS.map(([n], i) => <button key={n} type="button" aria-pressed={k === i} onClick={() => setK(i)} className="relative min-h-11 flex-auto rounded-[13px] px-3.5 py-2 text-base leading-tight font-semibold hover:text-red">{k === i && <motion.span layoutId="camera" className="face absolute inset-0 rounded-[13px] shadow-key" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}<span className="relative">{n}</span></button>)}</div>
          <div aria-live="polite" className="grid gap-3">{METHODS.map((m, i) => <div key={m} className={`grid grid-cols-[7.6em_1fr_1.9em] items-center gap-2.5 text-base md:grid-cols-[9.6em_1fr_2.2em] ${i === 4 ? 'font-extrabold' : ''}`}><span>{m}</span><span className="rounded-full bg-well p-1 shadow-in"><motion.i initial={false} animate={{ width: values[i] + '%' }} transition={{ duration: .7, ease: [.16, 1, .3, 1] }} className={`block h-5 min-w-5 rounded-full bg-linear-to-b shadow-[inset_0_2px_2px_#fff9,0_3px_5px_#54698c66] ${i === 4 ? 'from-[#ff7a55] to-[#dd2f26]' : i === 5 ? 'from-[#7fa9ec] to-blue' : 'from-[#c3cddd] to-[#8fa0ba]'}`} /></span><b className="text-right">{values[i]}</b></div>)}</div>
          <p className="mt-4.5 min-h-[4.7em] text-[15px] text-mute">{note}</p>
        </Tilt>
      </div>
    </section>
  );
}

const FIELDS = [['fare', 'Fare', 180, 20, 600, 5, v => '₹' + v], ['commission', 'Commission', 25, 0, 40, 1, v => v + '%'], ['pickup', 'Unpaid pickup', 2.5, 0, 10, .5, v => v + ' km'], ['distance', 'Trip', 6, 1, 30, .5, v => v + ' km'], ['minutes', 'Total time', 28, 5, 120, 1, v => v + ' min'], ['fuel', 'Fuel, a litre', 95, 60, 130, 1, v => '₹' + v]], rs = n => (n < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN');
function Gig() {
  const [v, setV] = useState(() => Object.fromEntries(FIELDS.map(([k, , d]) => [k, d])));
  const r = trip(v), parts = [['Driver keeps', Math.max(r.net, 0), '#2a5db0'], ['Platform', r.fee, '#d3202b'], ['Fuel', r.fuelCost, '#f2a71b'], ['Wear', r.wear, '#7d8ba3']];
  return (
    <section id="gig" className="band pt-0!">
      <h2 className="h-xl">What does a gig driver really keep?</h2>
      <div className={TWO}>
        <Rise>
          <div className="grid gap-4" role="img" aria-label="Of about 170 rupees an hour in gross pay, near 75 is left after costs">
            {[['The app shows', 170, 'from-[#3b74cf] to-[#214a90] text-white'], ['The driver keeps', 75, 'from-[#ffd071] to-[#f0a01a]']].map(([n, v, c], i) => <motion.div key={n} initial={{ width: '34%' }} whileInView={{ width: i ? '58%' : '100%' }} viewport={{ once: true, amount: .8 }} transition={{ duration: 1, delay: i * .25, ease: [.16, 1, .3, 1] }} className={`flex min-w-fit items-end justify-between gap-5 rounded-[26px] bg-linear-to-b px-6 py-4.5 whitespace-nowrap shadow-[inset_0_3px_3px_#fff6,inset_0_-5px_8px_#0b1a3633,0_16px_24px_-12px_#16233c99] ${c}`}><span className="pb-1 font-semibold">{n}</span><b className="font-show text-[clamp(44px,5vw,76px)] leading-none font-normal">₹{v}</b></motion.div>)}
          </div>
          <p className="lead mt-7 max-w-[58ch]">That's per hour. I compared Rapido, Uber, Ola, Swiggy and Zomato, and none of them shows drivers the second number. So I built a calculator that does.</p>
          <p className={P}>In my model, a flat subscription instead of commission is worth about ₹50 an hour to an auto driver.</p>
          <Row><Btn to="/assets/gig-economy-case-study.pdf">Read the case study (PDF)</Btn><More to="https://github.com/Sxashank/case-study">Data and code</More></Row>
          <Small>October 2026. Desk research from filings and press reports. ₹170 and ₹75 come from different sources, so treat the gap as a rough guide. The ₹50 is modelled, not measured.</Small>
        </Rise>
        <Tilt className={PANEL}>
          <form aria-label="Trip calculator" onSubmit={e => e.preventDefault()}>
            <h3 className="h-md mb-3">Move a slider, see one trip</h3>
            <div className="grid gap-x-7 gap-y-1 sm:grid-cols-2">{FIELDS.map(([k, label, , min, max, step, show]) => <label key={k} className="block font-semibold"><span className="flex justify-between gap-3">{label}<b className="font-extrabold tabular-nums">{show(v[k])}</b></span><input type="range" min={min} max={max} step={step} value={v[k]} aria-valuetext={show(v[k])} onChange={e => setV({ ...v, [k]: +e.target.value })} className="slide" style={{ '--v': (v[k] - min) / (max - min) }} /></label>)}</div>
            <output className="mt-6 block">
              <strong className="block text-[clamp(32px,3.6vw,52px)] leading-none font-black tracking-tight">{r.net < 0 ? `Loses ${rs(-r.net)}` : `Keeps ${rs(r.net)} of ${rs(v.fare)}`}</strong><span>{rs(r.perHour)} an hour, before any waiting time</span>
              <div aria-hidden="true" className="relative mt-4.5 mb-3.5 flex h-8.5 overflow-hidden rounded-full shadow-[0_8px_14px_-5px_#54698c80] after:absolute after:inset-0 after:rounded-full after:shadow-[inset_0_4px_4px_#fff8,inset_0_-6px_8px_#0b1a3640]">{parts.map(([n, a, c]) => <motion.i key={n} initial={false} animate={{ flexGrow: a }} style={{ background: c, flexBasis: 0 }} />)}</div>
              <div className="flex flex-wrap gap-x-4.5 gap-y-1 text-[15px]">{parts.map(([n, a, c]) => <span key={n}><i className="mr-1.5 inline-block size-3 rounded-full" style={{ background: c }} />{n} {rs(a)}</span>)}</div>
            </output>
            <p className="mt-4 text-[15px] text-mute">Assumes 25 km per litre and ₹1.5 per km of wear.</p>
          </form>
        </Tilt>
      </div>
    </section>
  );
}

function Blog() {
  const load = c => import('../three/balls.js').then(m => m.balls(c, ['rickshaw'], { ink: '#2a5db0', hot: '#f2a71b', place: (W, H) => phone() ? { x: W / 2, y: H * .56, s: Math.min(W, H) * .74 } : { x: W * .75, y: H * .5, s: Math.min(W * .36, H * .66) } }));
  const card = 'face block rounded-[26px] px-6.5 pt-5 pb-5.5 shadow-up transition hover:-translate-y-1 [&:hover_b]:text-red', name = 'mb-1.5 block text-[clamp(22px,1.9vw,28px)] leading-tight font-extrabold tracking-tight text-balance';
  return (
    <section id="blog" className="band relative bg-linear-to-b from-snow via-[#d6e3f6] to-snow pt-[min(100vw,56svh)]! md:grid md:min-h-svh md:items-center md:pt-[clamp(72px,9vw,140px)]!">
      <Scene className="absolute inset-x-0 top-0 h-[min(100vw,56svh)] md:h-full" load={load} />
      <div className="relative md:w-[min(48vw,600px)]">
        <h2 className="h-xl mb-7">Blog</h2>
        <div className="grid gap-4.5">{POSTS.map((p, i) => <Rise key={p.id} delay={i * .07}><Go to={'/blog/' + p.id} className={card}><b className={name}>{p.title}</b>{p.short}</Go></Rise>)}<Rise delay={.2}><a href="/assets/gig-economy-case-study.pdf" className={card}><b className={name}>Who really wins in India's gig economy?</b>Five platforms compared. October 2026, PDF.</a></Rise></div>
      </div>
    </section>
  );
}

function ResumeBand() {
  return (
    <section id="resume" className="band">
      <h2 className="h-xl">Pick a skill, see the proof</h2>
      <div className={TWO}>
        <p className="lead max-w-[58ch]">My resume is a page you can explore. Choose a skill and it shows where I've used it.</p>
        <div><div className="flex flex-wrap gap-3">{SKILLS.slice(0, 9).map(k => <Go key={k} to={'/resume?skill=' + encodeURIComponent(k)} className="face rounded-[15px] px-4.5 pt-3 pb-3.5 font-semibold shadow-key transition hover:-translate-y-0.5 hover:text-red active:translate-y-0.5 active:shadow-in">{k}</Go>)}</div><Row><Btn to="/resume">Explore my resume</Btn><More to="/assets/Sai-Shashank-Resume.pdf">See the one-page PDF</More></Row></div>
      </div>
    </section>
  );
}

const PHOTOS = [['arms', 'from behind, arms wide, facing a snowy valley beside prayer flags', 'col-span-3 aspect-7/5'], ['face', 'smiling in glasses and a white polo', 'aspect-3/4'], ['snow', 'standing on snow with the sun behind', 'aspect-3/4'], ['cafe', 'leaning on a cafe counter in a white jacket', 'aspect-3/4 object-[55%_42%]']], STATS = [['400+', 'Coding problems solved'], ['Specialist', 'My peak rank on Codeforces'], ['Top 20', 'At the III 5.0 college hackathon']];
function About() {
  return (
    <section id="about" className="band bg-linear-160 from-[#dc2f36] to-[#b9141f] text-white">
      <h2 className="h-xl">Off the clock</h2>
      <div className={TWO}>
        <Rise>
          <p className="lead max-w-[58ch]">I'm in my third year of IT at IIIT Allahabad, and I spend most of it on backends and the odd competitive programming contest.</p>
          <p className={P}>Off the laptop, it's mostly Minecraft, so this site has a Minecraft theme you can walk around in. On campus I'm part of the logistics team for Aporksha and the PR team for Effervescence. Next, I'm starting a video series about my road to a tech internship, wrong turns included.</p>
          <Row><Btn to="/minecraft" onClick={toMinecraft} className="from-[#fdfeff]! to-[#dfe7f2]! text-ink! shadow-photo!">Switch to Minecraft</Btn><More to={LINKS.instagram}>Follow on Instagram</More></Row>
        </Rise>
        <div className="grid grid-cols-3 gap-3 md:gap-5">{PHOTOS.map(([n, alt, c], i) => <Rise key={n} delay={i * .07} className={i ? '' : 'col-span-3'}><Tilt by={7}><img loading="lazy" src={`/assets/${n}.webp`} alt={`Sai Shashank ${alt}`} className={`w-full rounded-[22px] border-5 border-[#f6f8fc] object-cover shadow-photo md:border-7 ${c}`} /></Tilt></Rise>)}</div>
      </div>
      <dl className="mt-[clamp(56px,7vw,100px)] grid gap-[clamp(28px,5vw,72px)] md:grid-cols-3">{STATS.map(([n, t], i) => <Rise key={n} delay={i * .08}><dt className="font-show text-[clamp(56px,6.2vw,100px)] leading-none uppercase">{n}</dt><dd className="mt-2.5">{t}</dd></Rise>)}</dl>
    </section>
  );
}

const DONE = [['25+', 'APIs built'], ['10+', 'ERP modules'], ['30%', 'faster responses'], ['20+', 'pull requests']];
function Experience() {
  const [at, setAt] = useState(0), when = 'mb-2 font-bold text-red', a = 'underline underline-offset-4';
  return (
    <section id="experience" className="band">
      <h2 className="h-xl mb-10">Experience</h2>
      <Rise className="face rounded-[34px] p-[clamp(20px,3.4vw,52px)] shadow-up">
        <div className="grid gap-[clamp(28px,4vw,64px)] lg:grid-cols-2">
          <div>
            <p className={when}>June 2026 to now</p><h3 className="text-[clamp(27px,3vw,42px)] leading-tight font-black tracking-tight">Backend Engineer Intern, Adainsys</h3>
            <p className={`lead ${P}`}>I build the backend of an ERP that many finance teams share, in FastAPI and PostgreSQL. Each company sees only its own data, and important changes need a second person to approve them.</p>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4 lg:grid-cols-2">{DONE.map(([n, t]) => <div key={t}><dt className="font-show text-[clamp(44px,4.6vw,68px)] leading-none">{n}</dt><dd className="mt-1.5">{t}</dd></div>)}</dl>
          </div>
          <div>
            <h4 className="h-md">The ERP modules I worked on</h4>
            <div role="group" aria-label="ERP modules" className="mt-5 flex flex-wrap gap-2.5">{MODULES.map(([n], i) => <button key={n} type="button" aria-pressed={at === i} onClick={() => setAt(i)} onPointerEnter={e => e.pointerType === 'mouse' && setAt(i)} className="face min-h-12 rounded-[15px] px-4.5 pt-2 pb-2.5 font-semibold shadow-key transition hover:-translate-y-0.5 aria-pressed:translate-y-0.5 aria-pressed:bg-linear-to-b! aria-pressed:from-[#c81822] aria-pressed:to-[#dd3036] aria-pressed:text-white aria-pressed:shadow-[inset_0_4px_8px_#7d0a12,0_1px_0_#fff]">{n}</button>)}</div>
            <div aria-live="polite" className="mt-6 min-h-30 rounded-[22px] bg-well px-6 py-5 shadow-in"><motion.p key={at} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .3 }}><b className="block text-xl font-extrabold">{MODULES[at][0]}</b>{MODULES[at][1]}</motion.p></div>
          </div>
        </div>
      </Rise>
      <Rise className="mt-12 md:mt-16"><p className={when}>December 2026, in progress</p><h3 className="h-md">Judicex intake demo, team project</h3><p className={P}>A case draft that fills itself in while a lawyer and client talk. I wrote the step that extracts each field with its source and flags missing dates and conflicts. It extends the open-source <a className={a} href="https://github.com/JustVugg/judicex">Judicex</a>; see <a className={a} href="https://github.com/Sxashank/judicex">our fork</a>.</p></Rise>
    </section>
  );
}

export default function Home() {
  const [ask, setAsk] = useState(() => { try { return !sessionStorage.theme && !location.hash; } catch { return false; } });
  const pro = () => { try { sessionStorage.theme = 'pro'; } catch { /* private window */ } setAsk(false); };
  return (
    <>
      <AnimatePresence>{ask && <Gate key="gate" onPro={pro} />}</AnimatePresence>
      <div inert={ask}>
        <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-30 focus:rounded-lg focus:bg-white focus:p-3">Skip to projects</a>
        <Nav />
        <main><Hero /><Summary /><Work /><Experience /><Research /><Gig /><Blog /><ResumeBand /><About /></main>
        <footer id="contact" className="band bg-linear-160 from-[#3b74cf] to-[#214a90] text-white"><h2 className="h-xl max-w-[12em]">Got an internship or a hard data problem?</h2><Row><Btn to={LINKS.email}>Email me</Btn><More to={LINKS.github}>GitHub</More><More to={LINKS.linkedin}>LinkedIn</More><More to={LINKS.instagram}>Instagram</More></Row></footer>
      </div>
    </>
  );
}

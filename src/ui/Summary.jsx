import { useState } from 'react';
import { motion } from 'motion/react';
import { SUMMARY } from '../data/resume.js';
import { LINKS } from '../data/projects.js';
import { Btn, More, Rise, Row, Tilt } from './kit.jsx';

const LAYERS = [
  ['Interface', 'React, Tailwind, JavaScript', 'linear-gradient(135deg,#ff6a62,#d3202b)'],
  ['Services', 'FastAPI, Node.js, REST APIs', 'linear-gradient(135deg,#ffd071,#f2a71b)'],
  ['Data', 'PostgreSQL, Redis, LanceDB', 'linear-gradient(135deg,#7fa9ec,#2a5db0)'],
  ['Machine learning', 'PyTorch, scikit-learn, Whisper', 'linear-gradient(135deg,#4a5f8d,#16233c)'],
];
/** The stack, as an actual stack. Point at a layer to lift it out. */
function Stack() {
  const [on, setOn] = useState(1);
  return (
    <div className="grid h-full items-center gap-6 @md:grid-cols-[minmax(150px,1fr)_1.15fr]">
      <div aria-hidden="true" className="relative mx-auto h-56 w-full max-w-60 [perspective:1100px]">
        <div className="absolute inset-x-0 top-[34%] mx-auto size-34 [transform-style:preserve-3d] [transform:rotateX(58deg)_rotateZ(45deg)]">
          {LAYERS.map(([n, , bg], i) => <motion.i key={n} initial={false} animate={{ z: (3 - i) * 34 + (on === i ? 8 : 0), x: on === i ? 26 : 0, y: on === i ? 26 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} style={{ background: bg }} className="absolute inset-0 rounded-3xl shadow-[inset_0_2px_3px_#ffffff99,14px_14px_18px_-4px_#1b2a4959]" />)}
        </div>
      </div>
      <ul className="grid gap-1.5">{LAYERS.map(([n, what, bg], i) => <li key={n}><button type="button" aria-pressed={on === i} onClick={() => setOn(i)} onPointerEnter={e => e.pointerType === 'mouse' && setOn(i)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left leading-snug transition aria-pressed:bg-well aria-pressed:shadow-in"><i style={{ background: bg }} className="size-3.5 flex-none rounded-full" /><span><b className="block font-bold">{n}</b><span className="text-base text-mute">{what}</span></span></button></li>)}</ul>
    </div>
  );
}
const tile = 'rounded-[30px] p-[clamp(20px,2.4vw,36px)] shadow-up';
export default function Summary() {
  return (
    <section id="summary" className="band pb-0!">
      <h2 className="sr-only">Professional summary</h2>
      <div className="grid gap-[clamp(14px,1.6vw,24px)] md:grid-cols-6 lg:grid-cols-12">
        <Rise className="md:col-span-6 lg:col-span-8"><div className={`face flex h-full flex-col justify-center ${tile}`}>
          <p className="text-[clamp(28px,3.5vw,52px)] leading-[1.08] font-black tracking-tight text-balance">{SUMMARY.head}</p>
          <p className="lead mt-5 max-w-[56ch]">{SUMMARY.body}</p>
          <Row><Btn to="/resume">Explore my resume</Btn><More to={LINKS.email}>Email me</More></Row>
        </div></Rise>
        <Rise delay={.06} className="md:col-span-3 lg:col-span-4"><Tilt by={5} className="h-full"><img src="/assets/face.webp" alt="Sai Shashank smiling in glasses and a white polo" className="h-full max-h-[70svh] w-full rounded-[30px] border-7 border-[#f6f8fc] object-cover object-[50%_30%] shadow-up max-md:aspect-5/4 lg:absolute lg:inset-0 lg:max-h-none" /></Tilt></Rise>
        <Rise delay={.04} className="@container md:col-span-3 md:row-span-1 lg:col-span-6"><div className={`face h-full ${tile}`}><Stack /></div></Rise>
        <Rise delay={.08} className="md:col-span-3 lg:col-span-3"><div className={`flex h-full flex-col justify-between gap-6 bg-linear-150 from-[#3b74cf] to-[#214a90] text-white shadow-[0_18px_28px_-12px_#214a90b3]! ${tile}`}><p className="font-semibold">IIIT Allahabad<br />B.Tech in IT, 2024 to 2028</p><p><b className="block font-show text-[clamp(60px,6.4vw,104px)] leading-none font-normal">8.15</b>CGPA out of 10</p></div></Rise>
        <Rise delay={.12} className="md:col-span-3 lg:col-span-3"><div className={`flex h-full flex-col justify-between gap-6 bg-linear-150 from-[#ffd071] to-[#f0a01a] shadow-[0_18px_28px_-12px_#b67c0c99]! ${tile}`}><p className="font-semibold">Looking for<br />a software or AI internship</p><p><b className="block font-show text-[clamp(60px,6.4vw,104px)] leading-none font-normal">2027</b>this coming summer</p></div></Rise>
      </div>
    </section>
  );
}

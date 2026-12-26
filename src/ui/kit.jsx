import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { CRAFT, curtain } from '../lib/curtain.js';
import { hasWebGL } from '../three/stage.js';

/** A link that stays in the app when it can. */
export const Go = ({ to, ...p }) => /^\/(?!assets|minecraft)/.test(to) && !to.includes('#') ? <Link to={to} {...p} /> : <a href={to} {...p} />;
export const Btn = ({ to, className = '', children, onClick }) => <Go to={to} onClick={onClick} className={`inline-block rounded-2xl bg-linear-to-b from-[#ee4a4e] to-[#c81822] px-6.5 pt-3.5 pb-4 font-bold text-white shadow-red transition hover:-translate-y-0.5 hover:brightness-107 active:translate-y-0.5 active:scale-98 ${className}`}>{children}</Go>;
export const More = ({ to, children }) => <Go to={to} className="py-3 font-semibold underline underline-offset-4 hover:decoration-3">{children}</Go>;
export const Row = ({ children, className = '' }) => <p className={`mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 ${className}`}>{children}</p>;
export const Small = ({ children }) => <p className="mt-4.5 max-w-[58ch] text-[15px] text-mute">{children}</p>;
export const toMinecraft = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); try { sessionStorage.theme = 'craft'; } catch { /* private window */ } curtain(CRAFT, 'Switching to Minecraft theme', '/minecraft'); };

/** Rises into place the first time it is seen. */
export const Rise = ({ children, delay = 0, className }) => <motion.div className={className} initial={{ y: 46, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: '0px 0px -12% 0px' }} transition={{ duration: .7, delay, ease: [.16, 1, .3, 1] }}>{children}</motion.div>;

/** Leans towards the pointer. */
export function Tilt({ children, className, by = 3 }) {
  const x = useMotionValue(0), y = useMotionValue(0), rotateY = useSpring(useTransform(x, v => v * by), { stiffness: 160, damping: 18 }), rotateX = useSpring(useTransform(y, v => -v * by), { stiffness: 160, damping: 18 });
  return <motion.div className={className} style={{ rotateX, rotateY, transformPerspective: 900 }} onPointerMove={e => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width * 2 - 1); y.set((e.clientY - r.top) / r.height * 2 - 1); }} onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.div>;
}

/** Runs a three.js scene on a canvas. The 3D code loads on its own, so the page shows first. */
export function Scene({ load, onReady, className, still }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!hasWebGL()) { onReady?.(null); return; } let scene, gone = false; const c = document.createElement('canvas'); c.className = 'block size-full'; c.setAttribute('aria-hidden', 'true'); ref.current.append(c);
    load(c).then(s => { if (gone) return s.destroy(); scene = s; onReady?.(s); }).catch(() => onReady?.(null));
    return () => { gone = true; scene?.destroy(); c.remove(); };
  }, []);
  return <div ref={ref} className={className} aria-hidden="true">{still}</div>;
}

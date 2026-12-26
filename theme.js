// The block curtain that plays when you switch between the two themes.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const CRAFT = [['#74b545', '#5b9a37'], ['#7a5535', '#5b3d26'], ['#946b45', '#6b4a2d'], ['#808387', '#676a6e']], PRO = [['#d3202b', '#b01822'], ['#eef2f8', '#d5deeb'], ['#2a5db0', '#234f96'], ['#f2a71b', '#d98f0c']];
export function curtain(colors, text, href) {
  const c = document.createElement('div'); c.className = 'curtain'; c.setAttribute('role', 'status'); c.style.cssText = 'position:fixed;inset:0;z-index:99;overflow:hidden';
  const g = document.createElement('canvas'), W = g.width = innerWidth, H = g.height = innerHeight, x = g.getContext('2d'), s = Math.max(48, Math.ceil(W / 18)), cols = Math.ceil(W / s), rows = Math.ceil(H / s);
  g.style.cssText = 'width:100%;height:100%;display:block'; const p = document.createElement('p'), b = document.createElement('span'); b.textContent = text; b.style.cssText = 'background:#000c;padding:14px 26px 18px'; p.append(b); p.style.cssText = 'position:absolute;inset:0;margin:0;max-width:none;display:grid;place-content:center;text-align:center;font:700 clamp(28px,5vw,60px)/1.1 ' + (colors === CRAFT ? '"Pixelify Sans",' : '') + 'Figtree,sans-serif;color:#fff;padding:20px;opacity:0;transition:opacity .2s'; c.append(g, p); document.body.append(c);
  const r = n => { const v = Math.sin(n * 91.7) * 43758; return v - Math.floor(v); }, block = (i, j, y) => { const [a, b] = colors[Math.min(colors.length - 1, Math.floor((j / rows * .8 + r(i * 31 + j) * .35) * colors.length))], q = s / 8; x.fillStyle = a; x.fillRect(i * s, y, s, s); x.fillStyle = b; for (let k = 0; k < 14; k++) x.fillRect(i * s + Math.floor(r(i * 7 + j * 13 + k) * 8) * q, y + Math.floor(r(i * 17 + j * 3 + k * 5) * 8) * q, q, q); };
  const t0 = performance.now(), len = calm() ? 1 : 900;
  return new Promise(done => { (function draw(now) { const t = Math.min(1, (now - t0) / len); x.clearRect(0, 0, W, H); for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < cols; i++) { const d = (rows - 1 - j) / rows * .55 + r(i * 3 + j) * .18, k = Math.min(1, Math.max(0, (t - d) / .27)); if (k > 0) block(i, j, j * s - (1 - k * k) * (j + 1.2) * s); } if (t > .8) p.style.opacity = 1; if (t < 1) requestAnimationFrame(draw); else setTimeout(() => { if (href) location.href = href; done(c); }, calm() ? 300 : 500); })(t0); });
}
// Coming back with the browser's Back button must not leave the curtain up
addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.curtain').forEach(c => c.remove()); });

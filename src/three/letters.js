// The name, set in a real typeface and cut out of a solid block with soft edges.
import * as THREE from 'three';
import { calm, clamp, stage } from './stage.js';

function outline(cmds) {
  const p = new THREE.ShapePath();
  for (const [op, a] of cmds) {
    if (op === 'moveTo') p.moveTo(...a[0]); else if (op === 'lineTo') p.lineTo(...a[0]); else if (op === 'curveTo') p.bezierCurveTo(...a[0], ...a[1], ...a[2]);
    else if (op === 'qCurveTo') for (let i = 0; i < a.length - 1; i++) { const c = a[i], n = a[i + 1], e = i === a.length - 2 ? n : [(c[0] + n[0]) / 2, (c[1] + n[1]) / 2]; p.quadraticCurveTo(...c, ...e); }
  }
  return p.toShapes();
}

export function letters(canvas, word, font, { color = '#d3202b', depth = .2, bevel = .018, track = .03, rows = () => 1, top = () => .3, fill = .92, tall = .4 } = {}) {
  const front = new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .35, clearcoatRoughness: .3 }), side = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color).multiplyScalar(.62), roughness: .55 });
  const geo = {}, k = 1 / font.cap;
  for (const c of new Set(word)) { const g = new THREE.ExtrudeGeometry(outline(font.glyphs[c].d), { depth: depth * font.cap, bevelThickness: bevel * font.cap, bevelSize: bevel * font.cap, bevelOffset: -bevel * font.cap, bevelSegments: 5, curveSegments: 18 }); g.translate(-font.glyphs[c].w / 2, -font.cap / 2, -depth * font.cap / 2); g.scale(k, k, k); geo[c] = g; }
  const L = [...word].map((c, i) => { const m = new THREE.Mesh(geo[c], [front, side]); m.castShadow = m.receiveShadow = true; return { m, w: font.glyphs[c].w * k, i, a: 0, b: 0, spin: 0, lift: 0 }; }); let go = 0, born;
  const s = stage(canvas, (s, t) => {
    born ??= t; const R = rows(s.W, s.H), per = Math.ceil(L.length / R), widths = Array.from({ length: R }, (_, r) => L.slice(r * per, r * per + per).reduce((n, l) => n + l.w + track, -track));
    const h = Math.min(s.W * fill / Math.max(...widths), (s.H - 76) * tall / R), mid = Math.max(s.H * top(s.W, s.H), 80 + R * h * 1.07 / 2); // never under the menu
    s.light(s.W / 2, -s.H * .35, s.W * .62);
    L.forEach(l => {
      const r = Math.floor(l.i / per), row = L.slice(r * per, r * per + per), before = row.slice(0, l.i % per).reduce((n, o) => n + o.w + track, 0);
      const x = s.W / 2 + (before + l.w / 2 - widths[r] / 2) * h, y = -mid - (r - (R - 1) / 2) * h * 1.07, q = calm ? 1 : clamp((t - born - l.i * .055) / 1), e = 1 - Math.pow(1 - q, 4);
      const dx = (s.px - x) / h, dy = (s.py - y) / h, near = Math.exp(-(dx * dx + dy * dy) * 1.1); // letters turn to face the pointer
      l.a += (clamp(-dy, -1, 1) * near * .5 - l.a) * .12; l.b += (clamp(dx, -1, 1) * near * .75 + s.mx * .1 - l.b) * .12; l.lift += (near - l.lift) * .12; l.spin *= .94;
      l.m.position.set(x + (x - s.W / 2) * go * .9, y - (1 - e) * h * 1.25, go * 420 + l.lift * h * .12); l.m.scale.setScalar(h); l.m.rotation.set(l.a - (1 - e) * .9, l.b + l.spin, 0); l.at = [x, y, h];
    });
  });
  L.forEach(l => s.scene.add(l.m)); s.start();
  return { go(v) { go = v; s.redraw(); }, poke(x, y) { const l = L.find(l => l.at && Math.abs(l.at[0] - x) < l.at[2] * l.w / 2 && Math.abs(l.at[1] + y) < l.at[2] / 2); if (l && !calm) l.spin = Math.PI * 2; return !!l; }, destroy: s.destroy };
}

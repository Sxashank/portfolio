// One small sculpted object per project. Between two projects the old one bursts into balls and the next one forms.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { calm, clamp, stage } from './stage.js';

const C = { red: '#d9262f', gold: '#f5ad27', blue: '#2f66c0', navy: '#1b2a49', white: '#f7f9fc', sky: '#9fc0f0', green: '#2f8262', grey: '#b9c6da' };
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); }, TAU = Math.PI * 2;

function kit() {
  const mats = {}, mat = (c, o) => mats[c + JSON.stringify(o || '')] ??= new THREE.MeshPhysicalMaterial({ color: C[c] || c, roughness: .4, clearcoat: .5, clearcoatRoughness: .28, ...o }), g = new THREE.Group();
  const add = (geo, c, x = 0, y = 0, z = 0, o, to = g) => { const m = new THREE.Mesh(geo, mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; };
  const box = (w, h, d, c, x, y, z, r = .02, to) => add(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2, h / 2, d / 2)), c, x, y, z, null, to), ball = (r, c, x, y, z, to) => add(new THREE.SphereGeometry(r, 40, 28), c, x, y, z, null, to);
  const disc = (r, d, c, x, y, z, to, r2 = r) => { const m = add(new THREE.CylinderGeometry(r, r2, d, 64), c, x, y, z, null, to); m.rotation.x = Math.PI / 2; return m; }, ring = (r, w, c, x, y, z, to) => add(new THREE.TorusGeometry(r, w, 24, 80), c, x, y, z, null, to);
  return { g, mat, add, box, ball, disc, ring };
}
const puff = (shape, depth, bevel) => { const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 10, curveSegments: 40 }); geo.translate(0, 0, -depth / 2); return geo; };

export const OBJECTS = {
  recorder() {
    const { g, box, ball } = kit(), at = [[-.36, .1], [-.2, .1], [-.1, .17], [.06, .17], [.13, -.17], [.36, -.17]], z = .19;
    box(1.06, .74, .3, '#ff5b1f', 0, 0, 0, .1); box(.9, .56, .05, 'navy', 0, 0, .15, .05); for (const x of [-.34, .34]) box(.2, .09, .22, 'navy', x, -.4, 0, .03);
    for (const x of [-.24, .24]) box(.06, .13, .08, 'navy', x, .41, 0, .02); box(.56, .06, .08, 'navy', 0, .48, 0, .03);
    at.slice(1).forEach(([x, y], i) => { const [a, b] = at[i], lost = i === 3, w = lost ? .05 : .028, m = box(Math.hypot(x - a, y - b) + w, w, .03, lost ? '#ff5b1f' : 'white', (x + a) / 2, (y + b) / 2, z, w / 2); m.rotation.z = Math.atan2(y - b, x - a); });
    const head = new THREE.Group(); g.add(head); box(.014, .5, .014, 'gold', 0, 0, z + .03, .006, head); ball(.036, 'gold', 0, .25, z + .03, head);
    // The head runs back from the end to the drop, waits there, then goes to the end again
    return { g, turn: -.32, tick: t => { const c = t % 5, k = c < 1.2 ? c / 1.2 : c < 3.8 ? 1 : 1 - (c - 3.8) / 1.2; head.position.x = .38 - .32 * k * k * (3 - 2 * k); } };
  },
  flame() {
    const { g, add } = kit(), tongue = s => { const p = new THREE.Shape(), v = (x, y) => [x * s, y * s]; p.moveTo(...v(.02, .5)); p.bezierCurveTo(...v(.2, .3), ...v(.36, .1), ...v(.31, -.16)); p.bezierCurveTo(...v(.26, -.42), ...v(-.26, -.42), ...v(-.31, -.14)); p.bezierCurveTo(...v(-.34, .02), ...v(-.24, .1), ...v(-.2, .24)); p.bezierCurveTo(...v(-.15, .16), ...v(-.11, .13), ...v(-.07, .13)); p.bezierCurveTo(...v(-.09, .26), ...v(-.06, .4), ...v(.02, .5)); return p; };
    const out = add(puff(tongue(1.02), .1, .055), 'red', 0, .05, 0), mid = add(puff(tongue(.66), .08, .045), 'gold', .01, -.07, .1), core = add(puff(tongue(.34), .05, .03), '#fff1c9', .015, -.15, .19);
    for (const [x, z, h] of [[-.43, .06, .24], [-.31, .2, .19], [.32, .2, .2], [.44, .04, .27]]) for (let k = 0; k < 3; k++) add(new THREE.ConeGeometry(h * (.36 - k * .08), h * .5, 40), 'green', x, -.36 + h * (.2 + k * .27), z);
    return { g, tick: t => [out, mid, core].forEach((m, i) => { m.scale.set(1 + Math.sin(t * 3 + i) * .02, 1 + Math.sin(t * 4.1 + i * 1.6) * .035, 1); m.rotation.z = Math.sin(t * 2.3 + i * 1.3) * .03; }) };
  },
  notes() {
    const { g, add, box, ball, ring } = kit(), sheet = (c, x, y, z, r, up) => {
      const geo = new THREE.BoxGeometry(.66, .66, .012, 40, 40, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const q = Math.max(0, p.getX(i) - p.getY(i) - .26), b = p.getY(i) + .33; p.setZ(i, p.getZ(i) + q * q * up + b * (.33 * 2 - b) * -.12); } geo.computeVertexNormals();
      const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.z = r; g.add(h); add(geo, c, 0, 0, 0, { clearcoat: 0, roughness: .75, side: THREE.DoubleSide }, h); return h;
    };
    const a = sheet('#8fd9b6', -.15, .1, -.11, .2, .5), b = sheet('#ff9d8a', .17, .09, -.055, -.17, .6), top = sheet('#ffd257', 0, -.05, .02, -.03, 1.1);
    [[.11, .36], [-.03, .3], [-.17, .2]].forEach(([y, w], i) => { ring(.032, .0085, 'navy', -.23, y, .012, top); box(w, .034, .016, 'navy', -.15 + w / 2, y, .006, .008, top); if (!i) { const k = new THREE.Group(); k.position.set(-.228, y + .008, .03); top.add(k); const s1 = box(.034, .015, .015, 'red', -.018, -.012, 0, .007, k), s2 = box(.075, .015, .015, 'red', .02, .008, 0, .007, k); s1.rotation.z = -.8; s2.rotation.z = .95; } });
    const pin = new THREE.Group(); pin.position.set(0, .22, .03); pin.rotation.x = .35; top.add(pin); ball(.058, 'red', 0, 0, .115, pin); const neck = add(new THREE.CylinderGeometry(.026, .05, .075, 40), 'red', 0, 0, .045, null, pin); neck.rotation.x = -Math.PI / 2;
    return { g, tick: t => { top.rotation.z = -.03 + Math.sin(t * .9) * .02; a.rotation.z = .2 + Math.sin(t * .8 + 1) * .03; b.rotation.z = -.17 + Math.sin(t * .7 + 2) * .03; } };
  },
  voice() {
    const { g, add } = kit(), bars = Array.from({ length: 13 }, (_, i) => { const r = .024, m = [add(new THREE.CylinderGeometry(r, r, 1, 32), i % 5 === 2 ? 'red' : 'blue', (i - 6) * .078, 0, 0), add(new THREE.SphereGeometry(r, 32, 20), i % 5 === 2 ? 'red' : 'blue', (i - 6) * .078), add(new THREE.SphereGeometry(r, 32, 20), i % 5 === 2 ? 'red' : 'blue', (i - 6) * .078)]; return m; });
    return { g, tick: t => bars.forEach(([b, u, d], i) => { const w = Math.exp(-(((i - 6) / 5.2) ** 2)), h = .05 + w * (.3 + .5 * Math.abs(Math.sin(t * 1.9 + i * 1.1) * Math.sin(t * .8 + i * .5 + 1))); b.scale.y = h; u.position.y = h / 2; d.position.y = -h / 2; b.position.z = u.position.z = d.position.z = Math.sin(t + i * .5) * .03; }) };
  },
  packets() {
    const { g, mat, box } = kit(), items = [];
    for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) { const w = .1 + rnd(r * 7 + i) * .13; items.push({ m: box(w, .075, .075, 'blue', 0, .34 - r * .17, 0, .03), at: i / 4 + rnd(r + 3) * .2, v: .07 + (r % 3) * .025, bad: rnd(r * 5 + i * 3 + 1) > .7 }); }
    box(.07, 1, .07, 'navy', 0, 0, -.15, .035); box(.07, 1, .07, 'navy', 0, 0, .15, .035); box(.07, .07, .37, 'navy', 0, .5, 0, .03); box(.07, .07, .37, 'navy', 0, -.5, 0, .03);
    return { g, turn: -.55, tick: t => items.forEach(o => { const u = (o.at + t * o.v) % 1, x = (u - .5) * 1.25, s = clamp(Math.min(u, 1 - u) * 9), hit = o.bad && x > .05; o.m.position.x = x; o.m.position.z = hit ? Math.sin(clamp((x - .05) * 4) * Math.PI / 2) * .13 : 0; o.m.scale.setScalar(Math.max(.001, s) * (hit ? 1.15 : 1)); o.m.material = mat(hit ? 'red' : 'blue'); }) };
  },
  vault() {
    const { g, box, ball, disc, ring } = kit(); box(.92, .92, .42, 'blue', 0, 0, -.12, .09); box(.78, .78, .06, '#244f97', 0, 0, .09, .03); ring(.335, .032, 'white', 0, 0, .12); disc(.33, .09, 'sky', 0, 0, .13); disc(.27, .05, 'white', 0, 0, .18);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3; ball(.02, 'navy', Math.cos(a) * .3, Math.sin(a) * .3, .178); }
    box(.05, .17, .07, 'navy', -.4, .2, .13, .02); box(.05, .17, .07, 'navy', -.4, -.2, .13, .02); for (const x of [-.32, .32]) box(.16, .07, .2, 'navy', x, -.48, -.1, .03);
    const wheel = new THREE.Group(); wheel.position.z = .29; g.add(wheel); ring(.155, .021, 'gold', 0, 0, 0, wheel); disc(.05, .09, 'gold', 0, 0, -.03, wheel);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, s = box(.21, .03, .03, 'gold', Math.cos(a) * .105, Math.sin(a) * .105, 0, .014, wheel); s.rotation.z = a; ball(.031, 'gold', Math.cos(a) * .215, Math.sin(a) * .215, 0, wheel); }
    return { g, turn: -.38, tick: t => { const c = t % 6; wheel.rotation.z = -(c < 2 ? c * c * (3 - c) / 4 : c < 3 ? 1 : c < 5 ? 1 - ((c - 3) ** 2) * (3 - (c - 3)) / 4 : 0) * 2.6; } };
  },
  city() {
    const { g, add, box, ball } = kit(), map = new THREE.Group(); map.rotation.x = -.95; map.position.y = -.16; g.add(map); box(1.02, .92, .07, 'white', 0, 0, 0, .035, map);
    for (const y of [-.17, .16]) box(1, .075, .012, 'grey', 0, y, .038, .005, map); for (const x of [-.2, .2]) box(.075, .9, .012, 'grey', x, 0, .038, .005, map);
    for (const [x, y, w, h, z, c] of [[-.36, .31, .17, .15, .2, 'blue'], [0, .32, .2, .13, .12, 'sky'], [.36, .31, .16, .15, .27, 'blue'], [-.36, 0, .16, .15, .1, 'sky'], [.37, 0, .15, .16, .14, 'sky'], [-.36, -.32, .16, .14, .07, 'green'], [.36, -.32, .17, .14, .1, 'blue']]) box(w, h, z, c, x, y, .035 + z / 2, .02, map);
    const pin = new THREE.Group(); g.add(pin); ball(.17, 'red', 0, .27, 0, pin); const tip = add(new THREE.ConeGeometry(.148, .3, 48), 'red', 0, .055, 0, null, pin); tip.rotation.x = Math.PI; ball(.075, 'white', 0, .27, .115, pin);
    return { g, turn: -.3, tick: t => { pin.position.set(0, -.04 + Math.abs(Math.sin(t * 1.7)) * .06, .1); } };
  },
};

export function objects(canvas, names, { place }) {
  const O = names.map(n => ({ turn: -.2, ...OBJECTS[n]() })), N = innerWidth < 768 ? 240 : 420, hue = ['red', 'blue', 'gold', 'white'].map(c => new THREE.Color(C[c])), M = new THREE.Matrix4();
  const bits = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshPhysicalMaterial({ roughness: .4, clearcoat: .5 }), N); bits.castShadow = true; bits.frustumCulled = false; for (let i = 0; i < N; i++) bits.setColorAt(i, hue[i % 4]);
  const P = Array.from({ length: N }, (_, i) => { const a = rnd(i + .1) * TAU, h = rnd(i + .4) * 2 - 1, r = Math.sqrt(1 - h * h); return [Math.cos(a) * r, h, Math.sin(a) * r, .55 + rnd(i + .7) * .75, .012 + rnd(i + .9) * .02]; });
  const root = new THREE.Group(), wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: '#33507f', opacity: .2 })); wall.receiveShadow = true; root.add(bits, ...O.map(o => o.g)); let pos = 0, rx = 0, ry = 0;
  const s = stage(canvas, (s, t) => {
    const a = Math.min(O.length - 1, Math.floor(pos)), f = pos - a, out = clamp(1 - f / .5), into = clamp((f - .5) / .5), soft = v => v * v * (3 - 2 * v), burst = Math.sin(clamp(f) * Math.PI), { x, y, s: z } = place(s.W, s.H);
    ry += (s.mx * .45 + Math.sin(t * .5) * .12 - ry) * .07; rx += (s.my * .22 + .06 - rx) * .07; root.position.set(x, -y, 0); root.scale.setScalar(z); wall.position.set(x, -y, -z * .42); wall.scale.set(z * 3, z * 3, 1); s.light(x, -y, z * .95);
    O.forEach((o, i) => { const k = i === a ? soft(out) : i === a + 1 ? soft(into) : 0; o.g.visible = k > .004; if (!o.g.visible) return; o.tick(t); o.g.scale.setScalar(k); o.g.rotation.set(calm ? .1 : rx, (calm ? 0 : ry) + o.turn + (1 - k) * (i === a ? 2 : -2), 0); o.g.position.y = Math.sin(t * .9 + i) * .012; });
    bits.visible = burst > .02; if (!bits.visible) return;
    for (let i = 0; i < N; i++) { const [px, py, pz, d, r] = P[i], w = f * 3 + d * 2, c = Math.cos(w), n = Math.sin(w), k = d * (.25 + burst * .5), q = r * Math.min(1, burst * 1.6); M.makeScale(q, q, q).setPosition((px * c - pz * n) * k, py * k, (px * n + pz * c) * k * .7); bits.setMatrixAt(i, M); }
    bits.instanceMatrix.needsUpdate = true;
  });
  s.scene.add(root, wall); s.start();
  return { go(v) { pos = v; s.redraw(); }, destroy: s.destroy };
}

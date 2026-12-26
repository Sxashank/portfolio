// Soft 3D for the professional theme: balloon letters over the opening photo,
// and lit balls that re-form into a shape for every project.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { SHAPES, sample, rnd } from './particles.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function stage(canvas, draw) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 10, 9000), pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  scene.add(new THREE.HemisphereLight('#ffffff', '#a9bddb', 1.1));
  const sun = new THREE.DirectionalLight('#fff6ea', 2.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.radius = 7; sun.shadow.blurSamples = 16; sun.shadow.normalBias = 1.2; scene.add(sun, sun.target);
  const s = { r, scene, cam, sun, W: 1, H: 1, mx: 0, my: 0, px: -9e3, py: -9e3, on: false };
  const paint = ms => { draw(s, calm ? 0 : ms / 1000); r.render(scene, cam); };
  const loop = ms => { if (!s.on) return; paint(ms); if (!calm) requestAnimationFrame(loop); };
  // one unit is one CSS pixel at z = 0, with the origin at the top left of the canvas and y pointing down the page as negative
  const size = () => { s.W = canvas.clientWidth || 1; s.H = canvas.clientHeight || 1; r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.75 : 2)); r.setSize(s.W, s.H, false); cam.aspect = s.W / s.H; cam.position.set(s.W / 2, -s.H / 2, s.H / 2 / Math.tan(Math.PI / 12)); cam.near = cam.position.z * .3; cam.far = cam.position.z * 2; cam.updateProjectionMatrix(); s.sized?.(); if (calm) paint(0); };
  s.light = (x, y, span) => { sun.position.set(x - span * .5, y + span * .9, span * 1.5); sun.target.position.set(x, y, 0); Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: span * 4 }); sun.shadow.camera.updateProjectionMatrix(); };
  s.redraw = () => { if (calm) paint(0); };
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { const was = s.on; s.on = e.isIntersecting; if (s.on && !was) requestAnimationFrame(loop); }).observe(canvas);
  addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); s.px = e.clientX - b.left; s.py = -(e.clientY - b.top); s.mx = e.clientX / innerWidth * 2 - 1; s.my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  return s;
}

/* Balloon letters */
const V = (x, y) => new THREE.Vector3(x, y, 0), R = .122;
const STROKES = {
  S: [[[.5, .8], [.42, .93], [.26, .96], [.09, .88], [.06, .71], [.18, .57], [.36, .47], [.48, .34], [.46, .14], [.3, .04], [.13, .06], [.03, .2]]],
  H: [[[.05, .04], [.05, .96]], [[.49, .04], [.49, .96]], [[.05, .5], [.49, .5], .086]],
  A: [[[.02, .04], [.27, .96]], [[.27, .96], [.52, .04]], [[.12, .32], [.42, .32], .082]],
  N: [[[.05, .04], [.05, .96]], [[.05, .96], [.49, .04]], [[.49, .04], [.49, .96]]],
  K: [[[.06, .04], [.06, .96]], [[.5, .96], [.09, .47]], [[.16, .54], [.52, .04]]],
};
function letter(ch, mat) {
  const g = new THREE.Group(), cap = new THREE.SphereGeometry(R, 28, 20), add = (geo, p) => { const m = new THREE.Mesh(geo, mat); if (p) m.position.copy(p); m.castShadow = m.receiveShadow = true; g.add(m); };
  for (const s of STROKES[ch]) {
    const w = typeof s.at(-1) === 'number' ? s.at(-1) : R, P = s.filter(Array.isArray).map(p => V(p[0] - .27, p[1] - .5)), c = P.length > 2 ? new THREE.CatmullRomCurve3(P) : new THREE.LineCurve3(...P);
    add(new THREE.TubeGeometry(c, P.length > 2 ? 64 : 1, w, 28)); add(cap, P[0]); add(cap, P.at(-1));
  }
  return g;
}
export function letters(canvas, word) {
  const mat = new THREE.MeshPhysicalMaterial({ color: '#d3202b', roughness: .34, clearcoat: .7, clearcoatRoughness: .22, sheen: .4, sheenColor: '#ff9c8f' });
  const L = [...word].map((c, i) => ({ m: letter(c, mat), vx: 0, vy: 0, x: 0, y: 0, spin: 0, i })); let go = 0, born;
  const s = stage(canvas, (s, t) => {
    born ??= t; const two = s.W < s.H * .8, n = two ? 4 : 8, h = two ? Math.min(s.W * .33, s.H * .17) : Math.min(s.W * .166, s.H * .4), pitch = two ? s.W * .235 : h * .715, top = -s.H * (two ? .172 : .325);
    s.light(s.W / 2, -s.H * .35, s.W * .62);
    for (const l of L) {
      const c = l.i % n - (n - 1) / 2, row = two ? Math.floor(l.i / 4) : 0, k = clamp((t - born - l.i * .06) / .9), e = calm ? 1 : 1 - Math.pow(1 - k, 4) * Math.cos(k * 7);
      const hx = s.W / 2 + c * pitch + c * go * s.W * .16, hy = top - row * h * 1.06 + Math.sin(t * 1.1 + l.i * .9) * h * .018, dx = hx + l.x - s.px, dy = hy + l.y - s.py, d = Math.hypot(dx, dy);
      if (d < h * .8) { const f = (1 - d / h / .8) * h * .012 / (d + 1); l.vx += dx * f; l.vy += dy * f; }
      l.vx = (l.vx - l.x * .05) * .88; l.vy = (l.vy - l.y * .05) * .88; l.x += l.vx; l.y += l.vy; l.spin *= .95;
      l.m.position.set(hx + l.x, hy + l.y - (1 - e) * h * 1.4, go * 500); l.m.scale.setScalar(h * Math.max(.001, e));
      l.m.rotation.set(s.my * .12 + l.y / h * .8, s.mx * .22 + Math.sin(t * .8 + l.i) * .06 + l.x / h + l.spin, Math.sin(t * .7 + l.i * 1.7) * .03);
    }
    s.tops = L.map(l => [l, l.m.position.x, l.m.position.y, h]);
  });
  L.forEach(l => s.scene.add(l.m));
  return { go(v) { go = v; s.redraw(); }, poke(x, y) { const hit = s.tops?.find(([, a, b, h]) => Math.abs(a - x) < h * .35 && Math.abs(b + y) < h * .55); if (hit) { hit[0].spin = 6.28; hit[0].vy = hit[3] * .03; } return !!hit; } };
}

/* Balls that form each project's shape */
export function balls(canvas, names, { ink, hot, place }) {
  const N = innerWidth < 760 ? 760 : 1150, sets = names.map((n, k) => sample(n, N, k));
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .45, clearcoatRoughness: .3 }), N); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const group = new THREE.Group(), wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: '#33507f', opacity: .2 })); wall.receiveShadow = true; group.add(mesh);
  const inks = [new THREE.Color(ink), new THREE.Color(ink).offsetHSL(.012, 0, .07), new THREE.Color(ink).offsetHSL(-.01, 0, -.05)], hots = [new THREE.Color(hot), new THREE.Color(hot).offsetHSL(.015, 0, .05), new THREE.Color(hot).offsetHSL(0, 0, -.05)];
  const P = Array.from({ length: N }, (_, i) => ({ x: (rnd(i + .2) - .5) * 2.4, y: (rnd(i + .5) - .5) * 2.4, z: 0, vx: 0, vy: 0, vz: 0, r: rnd(i + .9), s: .82 + rnd(i + .4) * .4 }));
  const M = new THREE.Matrix4(), col = new THREE.Color(), ray = new THREE.Vector3(); let pos = 0, tilt = 0, nod = 0;
  const s = stage(canvas, (s, t) => {
    const a = Math.max(0, Math.min(sets.length - 1, Math.floor(pos))), b = Math.min(a + 1, sets.length - 1); let f = clamp(pos - a); f = f * f * (3 - 2 * f);
    const near = f < .5 ? a : b, move = SHAPES[names[near]].move, swirl = Math.sin(f * Math.PI), { x: cx, y: cy, s: z } = place(s.W, s.H), size = sets[a].r + (sets[b].r - sets[a].r) * f;
    tilt += (s.mx * .42 + Math.sin(t * .5) * .1 + swirl * .5 - tilt) * .07; nod += (s.my * .2 - nod) * .07;
    group.position.set(cx, -cy, 0); group.scale.setScalar(z); group.rotation.set(calm ? .05 : nod, calm ? -.15 : tilt, 0); group.updateMatrixWorld();
    wall.position.set(cx, -cy, -z * .2); wall.scale.set(z * 3, z * 3, 1); s.light(cx, -cy, z * .85);
    group.worldToLocal(ray.set(s.px, s.py, 0));
    for (let i = 0; i < N; i++) {
      const p = P[i], A = sets[a][i], B = sets[b][i]; let x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f, q = A[2] + (B[2] - A[2]) * f, wrap = false;
      if (move === 'flow' && swirl < .5) { const v = (x + .5 + t * .09 * (1 + Math.floor((y + .441) / .11) % 3)) % 1; wrap = v < .03; x = v - .5; }
      if (move === 'wave') y *= .62 + .38 * Math.sin(t * 3 + Math.floor((x + .5) * 34) * .9);
      if (move === 'drift') { y += Math.cos(t * .8 + x * 6) * .008; q += Math.sin(t * .9 + y * 6) * .012; }
      if (move === 'rise' && y < .34) { const k = (.34 - y) * .11; x += Math.sin(t * 3.2 + y * 9) * k; y += Math.sin(t * 5 + x * 14) * k * .5; }
      x += Math.cos(p.r * 40) * swirl * .24; y = -(y + Math.sin(p.r * 53) * swirl * .24); q += Math.sin(p.r * 91) * swirl * .4;
      if (calm || wrap && p.x > x + .5) { p.x = x; p.y = y; p.z = q; p.vx = p.vy = p.vz = 0; }
      const dx = p.x - ray.x, dy = p.y - ray.y, d = dx * dx + dy * dy; if (d < .02) { const k = (1 - d / .02) * .0075 / Math.sqrt(d + 1e-4); p.vx += dx * k; p.vy += dy * k; p.vz += .003; }
      p.vx = (p.vx + (x - p.x) * .06) * .78; p.vy = (p.vy + (y - p.y) * .06) * .78; p.vz = (p.vz + (q - p.z) * .06) * .78; p.x += p.vx; p.y += p.vy; p.z += p.vz;
      const k = size * p.s; M.makeScale(k, k, k).setPosition(p.x, p.y, p.z); mesh.setMatrixAt(i, M);
      const h = (near === a ? A : B)[3], c = (h ? hots : inks)[i % 3]; if (p.c !== c) { p.c = c; mesh.setColorAt(i, col.copy(c)); mesh.instanceColor.needsUpdate = true; }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  s.scene.add(group, wall);
  return { go(v) { pos = v; s.redraw(); } };
}

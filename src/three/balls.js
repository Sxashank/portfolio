// Lit balls that re-form into a picture.
import * as THREE from 'three';
import { calm, clamp, stage } from './stage.js';
import { SHAPES, rnd, sample } from './shapes.js';

export function balls(canvas, names, { ink, hot, place }) {
  const N = innerWidth < 768 ? 850 : 1500, sets = names.map((n, k) => sample(n, N, k));
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .45, clearcoatRoughness: .3 }), N); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const group = new THREE.Group(), wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: '#33507f', opacity: .2 })); wall.receiveShadow = true; group.add(mesh);
  // three shades of every colour, so the balls don't look printed
  const shades = c => [[.0, 0], [.012, .07], [-.01, -.05]].map(([h, l]) => new THREE.Color(c).offsetHSL(h, 0, l)), tones = names.map(n => [SHAPES[n].ink || ink, SHAPES[n].hot || hot, SHAPES[n].alt || ink].map(shades));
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
      const p = P[i], A = sets[a][i], B = sets[b][i]; let x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f, q = A[2] + (B[2] - A[2]) * f;
      if (move === 'drift') { y += Math.cos(t * .8 + x * 6) * .008; q += Math.sin(t * .9 + y * 6) * .012; }
      x += Math.cos(p.r * 40) * swirl * .24; y = -(y + Math.sin(p.r * 53) * swirl * .24); q += Math.sin(p.r * 91) * swirl * .4;
      if (calm) { p.x = x; p.y = y; p.z = q; p.vx = p.vy = p.vz = 0; }
      const dx = p.x - ray.x, dy = p.y - ray.y, d = dx * dx + dy * dy; if (d < .02) { const k = (1 - d / .02) * .0075 / Math.sqrt(d + 1e-4); p.vx += dx * k; p.vy += dy * k; p.vz += .003; }
      p.vx = (p.vx + (x - p.x) * .06) * .78; p.vy = (p.vy + (y - p.y) * .06) * .78; p.vz = (p.vz + (q - p.z) * .06) * .78; p.x += p.vx; p.y += p.vy; p.z += p.vz;
      const k = size * p.s; M.makeScale(k, k, k).setPosition(p.x, p.y, p.z); mesh.setMatrixAt(i, M);
      const h = (near === a ? A : B)[3], c = tones[near][h][i % 3]; if (p.c !== c) { p.c = c; mesh.setColorAt(i, col.copy(c)); mesh.instanceColor.needsUpdate = true; }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  s.scene.add(group, wall); s.start();
  return { go(v) { pos = v; s.redraw(); }, destroy: s.destroy };
}

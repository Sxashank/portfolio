import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const hasWebGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

/** A lit scene where one unit is one CSS pixel, the origin is the canvas's top left and y points up. */
export function stage(canvas, draw) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 10, 9000), pm = new THREE.PMREMGenerator(r), room = pm.fromScene(new RoomEnvironment(), .04);
  scene.environment = room.texture; scene.environmentIntensity = .55; scene.add(new THREE.HemisphereLight('#ffffff', '#a9bddb', 1.1));
  const sun = new THREE.DirectionalLight('#fff6ea', 2.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.radius = 7; sun.shadow.normalBias = 1.2; scene.add(sun, sun.target);
  const s = { r, scene, cam, sun, W: 1, H: 1, mx: 0, my: 0, px: -9e3, py: -9e3, on: false }; let raf = 0, dead = false;
  const paint = ms => { draw(s, calm ? 0 : ms / 1000); r.render(scene, cam); };
  const loop = ms => { if (dead || !s.on) return; paint(ms); if (!calm) raf = requestAnimationFrame(loop); };
  const size = () => {
    s.W = canvas.clientWidth || 1; s.H = canvas.clientHeight || 1; r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.75 : 2)); r.setSize(s.W, s.H, false);
    cam.aspect = s.W / s.H; cam.position.set(s.W / 2, -s.H / 2, s.H / 2 / Math.tan(Math.PI / 12)); cam.near = cam.position.z * .3; cam.far = cam.position.z * 2; cam.updateProjectionMatrix(); if (!dead) paint(performance.now());
  };
  s.light = (x, y, span) => { sun.position.set(x - span * .5, y + span * .9, span * 1.5); sun.target.position.set(x, y, 0); Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: span * 4 }); sun.shadow.camera.updateProjectionMatrix(); };
  s.redraw = () => { if (calm && !dead) paint(0); };
  const move = e => { const b = canvas.getBoundingClientRect(); s.px = e.clientX - b.left; s.py = -(e.clientY - b.top); s.mx = e.clientX / innerWidth * 2 - 1; s.my = e.clientY / innerHeight * 2 - 1; };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { const was = s.on; s.on = e.isIntersecting; if (s.on && !was) raf = requestAnimationFrame(loop); });
  s.start = () => { ro.observe(canvas); io.observe(canvas); addEventListener('pointermove', move, { passive: true }); };
  s.destroy = () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); room.dispose(); pm.dispose(); r.dispose(); };
  return s;
}

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { S, LAYER as L, METAL, paint, icon } from './textures.js';
import { W, D, H, SEA, G, CH, BLOCKS, B, PLOT, get, set, ground, generate, sign, mesh, boxMesh, cast } from './world.js';
import { makeUI } from './ui.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
const canvas = document.getElementById('world'), bar = document.getElementById('bar'), tick = () => new Promise(r => setTimeout(r));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t * t * t * (t * (t * 6 - 15) + 10), V = (x, y, z) => new THREE.Vector3(x, y, z);
const step = async (p, t) => { bar.style.width = p + '%'; bar.parentElement.setAttribute('aria-valuenow', p); document.getElementById('stage').textContent = t; await tick(); };
const portrait = () => innerWidth < innerHeight * .9;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: false }); }
catch { document.getElementById('stage').textContent = "This browser can't draw 3D. The professional theme has everything."; document.getElementById('bail').hidden = false; throw new Error('WebGL is not available'); }
await step(8, 'Painting blocks'); const tex = paint();
await step(30, 'Raising mountains'); let tall = portrait(); generate(tall);

/* Scene and block material */
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .1, 700);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const arr = (d, srgb) => { const t = new THREE.DataArrayTexture(d, S, S, tex.n); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
const uni = { tA: { value: arr(tex.A, true) }, tB: { value: arr(tex.B) }, uMetal: { value: tex.names.map(n => METAL[n] || 0) }, uGlow: { value: 1 } };
const blockMat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1 });
blockMat.onBeforeCompile = s => {
  Object.assign(s.uniforms, uni);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 tang; attribute vec2 kind; attribute vec2 buv; varying vec3 vT; varying vec2 vB; flat varying float vL; varying float vO;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = normalMatrix * tang; vB = buv; vL = kind.x; vO = kind.y;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform highp sampler2DArray tA; uniform highp sampler2DArray tB; uniform float uMetal[${tex.n}]; uniform float uGlow; varying vec3 vT; varying vec2 vB; flat varying float vL; varying float vO;`)
    .replace('#include <map_fragment>', 'vec4 cA = texture(tA, vec3(vB, vL)); vec4 cB = texture(tB, vec3(vB, vL)); if (cA.a < .5) discard; diffuseColor.rgb *= cA.rgb * mix(.38, 1., vO);')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = cB.b;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = uMetal[int(vL + .5)];')
    .replace('#include <normal_fragment_maps>', 'vec3 bn = vec3(cB.xy * 2. - 1., 0.); bn.z = sqrt(max(.05, 1. - dot(bn.xy, bn.xy))); vec3 tt = normalize(vT); normal = normalize(mat3(tt, cross(normal, tt), normal) * bn);')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += cA.rgb * cB.a * uGlow;');
};
const geo = m => { const g = new THREE.BufferGeometry(), f = (n, k) => new THREE.Float32BufferAttribute(n, k); g.setAttribute('position', f(m.P, 3)); g.setAttribute('normal', f(m.N, 3)); g.setAttribute('tang', f(m.T, 3)); g.setAttribute('buv', f(m.UV, 2)); g.setAttribute('kind', f(m.K, 2)); g.setIndex(m.I); return g; };
const chunks = {}, remesh = (cx, cz) => { const k = cx + ',' + cz, g = geo(mesh(cx, cz)); if (chunks[k]) { chunks[k].geometry.dispose(); chunks[k].geometry = g; } else { const m = chunks[k] = new THREE.Mesh(g, blockMat); m.castShadow = m.receiveShadow = true; scene.add(m); } };
await step(48, 'Planting trees'); const nx = Math.ceil(W / CH), nz = Math.ceil(D / CH);
for (let z = 0; z < nz; z++) { for (let x = 0; x < nx; x++) remesh(x, z); await step(50 + Math.round(30 * (z + 1) / nz), z < nz / 2 ? 'Building the village' : 'Lighting the lamps'); }
const part = (w, h, d, names, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo(boxMesh(w, h, d, names.map(n => L[n]))), blockMat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const plain = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: .9 })); m.position.set(x, y, z); m.castShadow = true; return m; };

/* Props: me, sheep, photos, the open book, crafting table, notice board, portal */
const me = new THREE.Group(), head = new THREE.Group(), hair = '#17120f', skin = '#b9805a';
head.add(plain(.8, .8, .8, skin, 0, .4, 0), plain(.88, .3, .88, hair, 0, .74, 0), plain(.88, .5, .3, hair, 0, .5, -.3), plain(.14, .1, .04, '#1a1a1f', -.18, .42, .41), plain(.14, .1, .04, '#1a1a1f', .18, .42, .41), plain(.3, .05, .04, '#7a4636', 0, .2, .41)); head.position.y = 2.3;
const arm = x => { const a = new THREE.Group(); a.add(plain(.36, 1.1, .38, '#2b2f3a', 0, -.45, 0), plain(.34, .22, .36, skin, 0, -1.1, 0)); a.position.set(x, 2.15, 0); return a; }, arms = [arm(-.62), arm(.62)];
me.add(head, ...arms, plain(.86, 1.15, .46, '#2b2f3a', 0, 1.7, 0), plain(.98, .28, .6, '#b71d24', 0, 2.2, 0), plain(.26, .8, .1, '#b71d24', .22, 1.8, .28), plain(.4, 1.15, .42, '#3b4a66', -.22, .57, 0), plain(.4, 1.15, .42, '#3b4a66', .22, .57, 0)); me.position.set(61.5, G + .5, 97); me.scale.setScalar(1.05); scene.add(me);
const sheep = [[48, 82], [44, 80], [66, 84], [70, 80], [30, 78]].map(([x, z], i) => { const s = new THREE.Group(), legs = [[-.35, -.5], [.35, -.5], [-.35, .5], [.35, .5]].map(([a, b]) => plain(.24, .6, .24, '#cbb8a4', a, .3, b)); s.add(part(1.1, .95, 1.5, ['white', 'white', 'white'], 0, 1, 0), plain(.6, .62, .6, '#cbb8a4', 0, 1.4, .9), part(.7, .4, .5, ['white', 'white', 'white'], 0, 1.72, .82), plain(.1, .1, .04, '#141414', -.18, 1.45, 1.21), plain(.1, .1, .04, '#141414', .18, 1.45, 1.21), ...legs); s.position.set(x, ground(x, z) + 1, z); s.userData = { legs, a: i * 1.7, go: 0, x, z }; scene.add(s); return s; });
await step(84, 'Hanging photos');
const loader = new THREE.TextureLoader(), photo = (src, x, y, w, h, z = 66.03) => loader.loadAsync(src).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const ir = t.image.width / t.image.height, r = w / h; if (ir > r) { t.repeat.x = r / ir; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = ir / r; t.offset.y = (1 - t.repeat.y) * (src.includes('cafe') ? .5 : .62); } const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: '#fff', emissiveMap: t, emissiveIntensity: .22 })); m.position.set(x, y, z + .14); scene.add(m, part(w + .4, h + .4, .2, ['log', 'log', 'log'], x, y, z)); }).catch(() => {});
await Promise.all([photo('assets/arms.webp', 11.6, G + 4.2, 6.6, 4.7), photo('assets/face.webp', 17.7, G + 4.2, 3.6, 4.8), photo('assets/snow.webp', 21.8, G + 4.2, 3.4, 4.8), photo('assets/cafe.webp', 25.3, G + 4.2, 2.6, 4.8)]);
const book = new THREE.Group(); for (const s of [-1, 1]) { const p = new THREE.Group(); p.add(plain(2, .3, 2.6, '#f4ecd8', s, .15, 0), plain(2.15, .12, 2.8, '#7d1f2a', s * 1.03, -.05, 0)); for (let i = 0; i < 6; i++) p.add(plain(1.4, .02, .1, '#6d6255', s, .31, -.9 + i * .34)); p.rotation.z = s * .22; book.add(p); } book.position.set(17.5, G + 3.4, 40.5); book.rotation.x = .5; scene.add(book);
const table = part(3.4, 3.4, 3.4, ['craft_top', 'craft_side', 'planks'], 38.5, G + 2.7, 92); scene.add(table);
for (let i = 0; i < 6; i++) scene.add(plain(i ? 7 + (i * 37 % 3) : 5, i ? .16 : .45, .06, i ? '#77706a' : '#1e1a17', i ? 94.4 - (3 - (i * 37 % 3)) / 2 : 92.6, G + 5.6 - i * .72, 92.06));
const portal = new THREE.Mesh(new THREE.PlaneGeometry(5, 7), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u; uniform float t; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=floor(u*vec2(40.,56.))/vec2(8.,8.);float a=n(p+vec2(sin(t*.7+p.y),t*.8));a=.6*a+.4*n(p*2.1-vec2(t*.5,cos(t*.4+p.x)));gl_FragColor=vec4(mix(vec3(.12,.0,.35),vec3(1.1,.35,1.9),a*a*1.7),1.);}` })); portal.position.set(74.5, G + 5.5, 90.5); scene.add(portal);

/* Water, sky, clouds, fire */
const wn = (() => { const n = 64, d = new Uint8Array(n * n * 4), f = (x, y) => Math.sin(x / n * 6.283 * 2 + Math.sin(y / n * 6.283) * 2) + Math.sin(y / n * 6.283 * 3 + Math.sin(x / n * 6.283 * 2) * 1.5); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = v => v & ~3, a = f(q(x) - 2, q(y)) - f(q(x) + 2, q(y)), b = f(q(x), q(y) - 2) - f(q(x), q(y) + 2), l = Math.hypot(a, b, 3), o = (y * n + x) * 4; d[o] = (a / l * .5 + .5) * 255; d[o + 1] = (b / l * .5 + .5) * 255; d[o + 2] = (3 / l * .5 + .5) * 255; d[o + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(150, 150); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
const water = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ color: '#1c6f8f', roughness: .12, metalness: .1, normalMap: wn, normalScale: new THREE.Vector2(.5, .5), transparent: true, opacity: .84 })); water.rotation.x = -Math.PI / 2; water.position.set(W / 2, SEA + .38, D / 2); water.receiveShadow = true; scene.add(water);
const skyU = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: V(0, 1, 0) }, sunC: { value: new THREE.Color() }, star: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 d; void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d; uniform vec3 top,low,sun,sunC; uniform float star; float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
void main(){vec3 n=normalize(d);float e=max(n.y,0.);vec3 c=mix(low,top,pow(e,.36));vec3 a=normalize(cross(sun,vec3(0.,1.,.01))),b=cross(a,sun);float q=max(abs(dot(n,a)),abs(dot(n,b)));float f=step(0.,dot(n,sun));c+=sunC*f*(smoothstep(.052,.05,q)*3.+exp(-q*7.)*.35);vec2 st=n.xz/(n.y+.35)*42.;vec2 g=floor(st),u=abs(fract(st)-.5);c+=star*step(.985,h(vec3(g,1.)))*step(.04,n.y)*step(max(u.x,u.y),.11)*(.4+h(vec3(g,7.)));gl_FragColor=vec4(c,1.);}` })); scene.add(sky);
const clouds = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ transparent: true, opacity: .85 }), 60), M = new THREE.Matrix4(); clouds.frustumCulled = false; scene.add(clouds);
const cl = Array.from({ length: 60 }, (_, i) => { const r = n => { const v = Math.sin(i * 91.7 + n * 13.1) * 9999; return v - Math.floor(v); }, k = Math.floor(i / 3); return { x: (k * 73 % 400) - 140 + r(1) * 16, z: (k * 131 % 330) - 190 + r(2) * 12, w: 10 + r(3) * 18, d: 8 + r(4) * 10, y: 62 + (i % 3) * 1.2 }; });
const FN = touch ? 90 : 190, flames = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), FN), smoke = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#14100f', transparent: true, opacity: .3 }), 60);
flames.frustumCulled = smoke.frustumCulled = false; scene.add(flames, smoke); const spots = []; for (let z = 50; z < 80; z++) for (let x = 88; x < 107; x++) for (let y = G + 1; y < G + 8; y++) if (get(x, y, z) === B.char) spots.push([x + .5, y + .5, z + .5]); [[70, 41], [78, 42]].forEach(([x, z]) => { for (let i = 0; i < 3; i++) spots.push([x + .5, G + 1, z + .5]); });
const motes = Array.from({ length: 40 }, (_, i) => ({ a: i * 2.4, s: .4 + (i % 7) / 9 })), mote = new THREE.InstancedMesh(new THREE.BoxGeometry(.14, .14, .14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, .5, 2.6) }), 40); mote.frustumCulled = false; scene.add(mote);
const beam = new THREE.Mesh(new THREE.BoxGeometry(.7, 120, .7), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 1.6, 2), transparent: true, opacity: .35, depthWrite: false })); beam.position.set(38.5, G + 72, 52.5); scene.add(beam);

/* Light and colour grade for each time of day */
const C = c => new THREE.Color(c), TIMES = [
  { name: 'Day', sun: V(.62, .72, .5), sc: C('#fff4e0'), si: 3.1, top: C('#4f8df2'), low: C('#bcd6ff'), hemi: 1.05, env: .55, glow: 1, star: 0, exp: 1, lift: [0, .002, .008], gain: [1.01, 1.01, 1], sat: 1.1, con: 1.05, vig: .12 },
  { name: 'Noon', sun: V(.35, .95, .4), sc: C('#fff3dc'), si: 3.6, top: C('#2c78d8'), low: C('#bfe0f7'), hemi: 1, env: .6, glow: .9, star: 0, exp: 1, lift: [0, .004, .012], gain: [1.02, 1.01, .98], sat: 1.18, con: 1.07, vig: .16 },
  { name: 'Sunset', sun: V(-.85, .24, .42), sc: C('#ff8a3c'), si: 3.6, top: C('#37438f'), low: C('#ff9a55'), hemi: .6, env: .5, glow: 1.9, star: .15, exp: 1.02, lift: [.03, .004, .035], gain: [1.1, .97, .88], sat: 1.2, con: 1.1, vig: .32 },
  { name: 'Night', sun: V(-.4, .72, .55), sc: C('#8fb4ff'), si: 2.1, top: C('#060d2c'), low: C('#24407c'), hemi: .8, env: .9, glow: 2.6, star: 1.5, exp: 1.25, lift: [.004, .014, .045], gain: [.9, .98, 1.14], sat: 1.05, con: 1.08, vig: .4 }];
const sun = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#fff', '#6b5a45', 1); sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 1536 : 3072); Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52, near: 1, far: 260 }); sun.shadow.normalBias = .06; sun.shadow.autoUpdate = false; sun.shadow.bias = -.0004; scene.add(sun, sun.target, hemi); scene.fog = new THREE.Fog('#fff', 110, 330);
const glows = [['#a040ff', 40, 18, 74.5, G + 5, 93], ['#ff6a1a', 60, 26, 94, G + 5, 62], ['#ffc46b', 30, 16, 17.5, G + 6, 44], ['#ffc46b', 26, 15, 17.5, G + 6, 70]].map(([c, i, d, x, y, z]) => { const p = new THREE.PointLight(c, i, d, 1.7); p.position.set(x, y, z); p.userData.i = i; scene.add(p); return p; });
await step(92, 'Mixing the light');
const pm = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(), envSky = sky.clone(); envScene.add(envSky);
const paintSky = t => { skyU.top.value.copy(t.top); skyU.low.value.copy(t.low); skyU.sun.value.copy(t.sun).normalize(); skyU.sunC.value.copy(t.sc); skyU.star.value = t.star; };
envSky.scale.setScalar(.1); const envs = TIMES.map(t => { paintSky({ ...t, star: 0 }); return pm.fromScene(envScene, 0, .1, 200).texture; });
const mix = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a.clone().lerp(b, k);
let time = 0, from = TIMES[0], cur = { ...TIMES[0] }, blend = 1;
function applyTime() {
  const k = ease(blend), to = TIMES[time]; cur = {}; for (const p in to) cur[p] = p === 'name' ? to.name : mix(from[p], to[p], k);
  paintSky(cur); sun.color.copy(cur.sc); sun.intensity = cur.si; hemi.color.copy(cur.top).lerp(C('#fff'), .55); hemi.intensity = cur.hemi; scene.fog.color.copy(cur.low); scene.environment = envs[k > .5 ? time : TIMES.findIndex(t => t.name === from.name)] || envs[time]; scene.environmentIntensity = cur.env; uni.uGlow.value = cur.glow; renderer.toneMappingExposure = cur.exp; clouds.material.color.copy(cur.low).lerp(C('#fff'), time === 3 ? .1 : .6);
  const u = grade.uniforms; u.lift.value.set(...cur.lift); u.gain.value.set(...cur.gain); u.sat.value = cur.sat; u.con.value = cur.con; u.vig.value = cur.vig;
}
export const setTime = i => { from = { ...cur, name: TIMES[time].name }; time = i % 4; blend = calm ? 1 : 0; applyTime(); return TIMES[time].name; };

const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: touch ? 2 : 4 }), composer = new EffectComposer(renderer, target), bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .38, .55, .92);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, lift: { value: V(0, 0, 0) }, gain: { value: V(1, 1, 1) }, sat: { value: 1 }, con: { value: 1 }, vig: { value: .2 }, zone: { value: V(1, 1, 1) } }, vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 lift,gain,zone; uniform float sat,con,vig; varying vec2 u;
void main(){vec3 c=texture2D(tDiffuse,u).rgb;c=(c*gain*zone)+lift*(1.-c);c=(c-.5)*con+.5;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);vec2 q=u-.5;c*=1.-vig*smoothstep(.25,.8,length(q)*1.15);gl_FragColor=vec4(clamp(c,0.,1.),1.);}` });
composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(grade); applyTime();

/* Places the camera can visit */
export const STOPS = {
  home: { eye: [56, 14.5, 107], look: [56, 18.5, 70], wide: 1.05 }, projects: { eye: [64, 41, 80], look: [64, 12, 42], wide: 1, tall: [64, 96, 112] }, research: { eye: [95, 27, 88.5], look: [96.5, 10, 62], wide: 1.2 }, resume: { eye: [18, 15.5, 55], look: [17.5, 14, 40], wide: 1.35 },
  about: { eye: [17.5, 16.2, 86], look: [17.5, 14, 65], wide: 1.35 }, blog: { eye: [94.5, 15, 104], look: [94.5, 14, 90], wide: 1.4 }, contact: { eye: [74.5, 15, 104], look: [74.5, 15, 90], wide: 1.3 }, craft: { eye: [35, 15.5, 101], look: [38.5, 12.6, 92], wide: 1.25 } };
for (const [k, [x, z]] of Object.entries(PLOT)) STOPS[k] = { eye: z > 45 ? [x + 5, G + 10, z + 15.5] : [x + 10, G + 12, z + 17], look: [x + .5, G + (k === 'fireline' ? 8 : 4.5), z], wide: 1.3 };
const pose = k => { const s = STOPS[k], look = V(...s.look), eye = V(...(portrait() && s.tall || s.eye)), f = portrait() ? s.wide * (k === 'home' ? 1.15 : 1) : innerWidth / innerHeight < 1.35 ? 1.12 : 1; return { look, eye: eye.sub(look).multiplyScalar(f).add(look) }; };
let here = 'home', walking = false, flight = null; const eye = pose('home').eye, look = pose('home').look, mouse = { x: 0, y: 0, sx: 0, sy: 0 }, shift = { x: 0, y: 0, tx: 0, ty: 0 };
export function fly(k, fast) {
  here = k; const to = pose(k), d = eye.distanceTo(to.eye); if (calm || fast) { eye.copy(to.eye); look.copy(to.look); flight = null; return; }
  flight = { t: 0, s: clamp(d / 45, .9, 2.1), e0: eye.clone(), l0: look.clone(), e1: to.eye, l1: to.look, arc: Math.min(16, d * .18) };
}
/* On foot */
const P = { p: V(56, 11, 98), v: V(0, 0, 0), yaw: 0, pitch: 0, ground: false }, keys = {}, solid = (x, y, z) => { const b = get(Math.floor(x), Math.floor(y), Math.floor(z)); return b > 0; };
const blocked = p => { for (const x of [-.3, .3]) for (const z of [-.3, .3]) for (const y of [0, .9, 1.7]) if (solid(p.x + x, p.y + y, p.z + z)) return true; return false; };
const drag = () => { try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch {} };
export function walk(on) {
  walking = on; flight = null; Object.keys(keys).forEach(k => keys[k] = 0);
  if (on) { const s = { home: [57, 99], projects: [57, 62], research: [97, 82], resume: [18, 49], about: [18, 74], blog: [94, 99], contact: [75, 99], craft: [38, 99] }[here] || [PLOT[here][0], PLOT[here][1] + 8]; P.p.set(s[0] + .5, G + 1, s[1] + .5); while (blocked(P.p) && P.p.y < H) P.p.y++; P.v.set(0, 0, 0); P.yaw = 0; P.pitch = .05; me.visible = here !== 'home'; if (!touch) drag(); }
  else { document.exitPointerLock?.(); me.visible = true; const f = V(0, 0, 0); camera.getWorldDirection(f); look.copy(eye).addScaledVector(f, 20); fly(near() || 'home'); } aim.visible = false;
}
const near = () => { let best = null, bd = 13; for (const [k, s] of Object.entries(STOPS)) if (k !== 'home' && k !== 'projects') { const d = Math.hypot(P.p.x - s.look[0], P.p.z - s.look[2]) - (k === 'research' ? 9 : 0); if (d < bd) { bd = d; best = k; } } return best; };
const aim = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.01, 1.01)), new THREE.LineBasicMaterial({ color: '#111' })); aim.visible = false; scene.add(aim);
const bits = [], chip = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .16, .16), new THREE.MeshLambertMaterial(), 80); chip.frustumCulled = false; scene.add(chip);
const tint = id => { const l = BLOCKS[id].f[1], o = (l * S * S + S * 8 + 8) * 4; return C(`rgb(${tex.A[o]},${tex.A[o + 1]},${tex.A[o + 2]})`); };
const change = (x, y, z, id) => { set(x, y, z, id); const seen = new Set(); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const cx = Math.floor((x + a) / CH), cz = Math.floor((z + b) / CH); if (cx >= 0 && cz >= 0 && cx < nx && cz < nz) seen.add(cx + ',' + cz); } seen.forEach(k => remesh(...k.split(',').map(Number))); };
const dir = V(0, 0, 0), sight = () => { camera.getWorldDirection(dir); return cast(camera.position, dir, 6); };
export function mine() { const s = walking && sight(); if (!s || s.hit[1] < 2) return 0; const id = get(...s.hit), c = tint(id); change(...s.hit, 0); for (let i = 0; i < 14; i++) bits.push({ p: V(s.hit[0] + Math.random(), s.hit[1] + Math.random(), s.hit[2] + Math.random()), v: V((Math.random() - .5) * 4, Math.random() * 4, (Math.random() - .5) * 4), t: .8, c }); while (bits.length > 80) bits.shift(); return id; }
export function place(id) { const s = walking && sight(); if (!s) return false; const [x, y, z] = s.before; if (get(x, y, z) || x < 0 || z < 0 || x >= W || z >= D || y >= H) return false; set(x, y, z, id); if (blocked(P.p)) { set(x, y, z, 0); return false; } change(x, y, z, id); return true; }
export const press = (k, v) => { keys[k] = v; };
const sheet = matchMedia('(max-width:900px) and (orientation:portrait)'); let panned = false;   // panels open from the bottom here, and at the side everywhere else
export const pan = on => { panned = on; shift.tx = on && !sheet.matches ? .19 : 0; shift.ty = on && sheet.matches ? .22 : 0; };

/* Pointer: click a build, look around on foot */
let down = null; const ray = new THREE.Raycaster();
const zone = (x, z) => { for (const [k, [a, b]] of Object.entries(PLOT)) if (Math.abs(x - a) < 9 && Math.abs(z - b) < 7) return k; for (const [k, a, b, w, d] of [['research', 97, 64, 12, 18], ['resume', 17, 42, 10, 9], ['about', 17, 67, 12, 7], ['blog', 94, 91, 9, 5], ['contact', 74, 91, 6, 5], ['craft', 38, 92, 5, 5]]) if (Math.abs(x - a) <= w && Math.abs(z - b) <= d) return k; };
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, m: 0, b: e.button }; if (walking && !touch) { if (document.pointerLockElement === canvas) ui.hand(e.button); else drag(); } try { canvas.setPointerCapture(e.pointerId); } catch {} });
canvas.addEventListener('pointermove', e => { const locked = document.pointerLockElement === canvas; if (walking && (locked || down)) { const k = touch ? .006 : .0024, dx = locked ? e.movementX : e.clientX - down.x, dy = locked ? e.movementY : e.clientY - down.y; P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k, -1.5, 1.5); if (down && !locked) { down.m += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY; } } else { if (down) down.m = Math.max(down.m, Math.hypot(e.clientX - down.x, e.clientY - down.y)); mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; canvas.style.cursor = !walking && !touch && pick(e) ? 'pointer' : ''; } });
canvas.addEventListener('pointerup', e => { const d = down; down = null; if (!d || d.m > 9) return; if (walking) { if (document.pointerLockElement !== canvas) ui.hand(d.b); } else { const k = pick(e); if (k) ui.open(k); } });
function pick(e) { ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camera); const h = cast(ray.ray.origin, ray.ray.direction, 140); return h && zone(h.hit[0], h.hit[2]); }
let wheel = 0; canvas.addEventListener('wheel', e => { e.preventDefault(); if (walking) return ui.scroll(Math.sign(e.deltaY)); if (flight) return; wheel += e.deltaY; if (Math.abs(wheel) > 90) { ui.tour(Math.sign(wheel)); wheel = 0; } }, { passive: false });

/* Frame loop */
const resign = () => { tall = portrait(); sign(tall); for (let x = 1; x <= 5; x++) remesh(x, 4); while (blocked(P.p) && P.p.y < H) P.p.y++; sun.shadow.needsUpdate = true; };
let ratio = 1, level = 0; const size = () => { if (portrait() !== tall) resign(); pan(panned); ratio = Math.min(devicePixelRatio, [1.5, 1.1, .85][level]); camera.aspect = innerWidth / innerHeight; camera.fov = portrait() ? 74 : 58; camera.updateProjectionMatrix(); renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); composer.setPixelRatio(ratio); composer.setSize(innerWidth, innerHeight); if (!walking) fly(here, true); }; size(); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 300));   // iPhones can report the old size at first
const q = new THREE.Quaternion(), sc = V(1, 1, 1), po = V(0, 0, 0), col = new THREE.Color(), clock = new THREE.Clock(); let T = 0, slow = 0, frames = 0, zoneMix = V(1, 1, 1);
export const stats = () => ({ frames, T, level, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, here, walking, p: P.p.toArray() });
function frame() {
  const dt = Math.min(.05, clock.getDelta()); T += calm ? 0 : dt; frames++;
  if (frames > 30 && level < 2 && !document.hidden) { slow = dt > .024 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { slow = 0; level++; if (level > 1) bloom.enabled = false; size(); } }   // step the quality down until it runs smoothly
  if (blend < 1) { blend = Math.min(1, blend + dt / 2.4); applyTime(); }
  if (walking) {
    const f = (keys.w ? 1 : 0) - (keys.s ? 1 : 0), r = (keys.d ? 1 : 0) - (keys.a ? 1 : 0), sp = keys.run ? 8 : 5.2, sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), l = Math.hypot(f, r) || 1, wet = P.p.y < SEA + .3;
    P.v.x += ((-sn * f + cs * r) / l * sp - P.v.x) * Math.min(1, dt * 12); P.v.z += ((-cs * f - sn * r) / l * sp - P.v.z) * Math.min(1, dt * 12); P.v.y -= (wet ? 6 : 24) * dt; if (wet) P.v.y = Math.max(P.v.y, -2);
    if (keys.jump && (P.ground || wet)) { P.v.y = wet ? 5 : 8.2; P.ground = false; }
    for (const a of ['x', 'z', 'y']) { const o = P.p[a]; P.p[a] += P.v[a] * dt; if (blocked(P.p)) { P.p[a] = o; if (a === 'y') { P.ground = P.v.y < 0; P.v.y = 0; } else if (P.ground && touch) { P.v.y = 8.2; P.ground = false; } } else if (a === 'y') P.ground = false; }
    P.p.x = clamp(P.p.x, 1, W - 1); P.p.z = clamp(P.p.z, 1, D - 1); if (P.p.y < 1) P.p.y = G + 6;
    camera.position.set(P.p.x, P.p.y + 1.55 + (P.ground && (f || r) && !calm ? Math.sin(T * 11) * .05 : 0), P.p.z); camera.rotation.set(P.pitch, P.yaw, 0, 'YXZ'); eye.copy(camera.position); if (f || r) ui.walked(); ui.near(near());
    const s = sight(); aim.visible = !!s; if (s) aim.position.set(s.hit[0] + .5, s.hit[1] + .5, s.hit[2] + .5);
  } else {
    if (flight) { flight.t = Math.min(1, flight.t + dt / flight.s); const k = ease(flight.t); eye.lerpVectors(flight.e0, flight.e1, k); eye.y += Math.sin(k * Math.PI) * flight.arc; look.lerpVectors(flight.l0, flight.l1, k); if (flight.t === 1) flight = null; }
    mouse.sx += (mouse.x - mouse.sx) * .05; mouse.sy += (mouse.y - mouse.sy) * .05; const drift = calm ? 0 : 1; po.subVectors(eye, look); const r = po.length() * .045; camera.position.copy(eye); camera.position.x += (mouse.sx + Math.sin(T * .22) * .5) * r * drift; camera.position.y += (-mouse.sy + Math.sin(T * .31) * .35) * r * .6 * drift; camera.lookAt(look);
  }
  shift.x += (shift.tx - shift.x) * (calm ? 1 : .09); shift.y += (shift.ty - shift.y) * (calm ? 1 : .09); if (shift.x > .002 || shift.y > .002) camera.setViewOffset(innerWidth, innerHeight, shift.x * innerWidth, shift.y * innerHeight, innerWidth, innerHeight); else camera.clearViewOffset();
  // keep the shadow map centred on what you're looking at, in whole texels so it doesn't shimmer
  const fx = walking ? P.p.x : clamp(look.x, 40, 72), fz = walking ? P.p.z : look.z + 6, sn = v => Math.round(v * 2) / 2; sun.target.position.set(sn(fx), G, sn(fz)); sun.position.copy(cur.sun).normalize().multiplyScalar(120).add(sun.target.position); sky.position.copy(camera.position);
  const zx = camera.position.x, hot = Math.max(0, 1 - Math.hypot(look.x - 97, look.z - 64) / 20) * (walking ? 0 : 1), pur = Math.max(0, 1 - Math.hypot(look.x - 74, look.z - 90) / 12) * (walking ? 0 : 1); zoneMix.set(1 + hot * .08 + pur * .02, 1 - hot * .03 - pur * .06, 1 - hot * .12 + pur * .08); grade.uniforms.zone.value.copy(zoneMix);
  // everything that moves
  wn.offset.set(T * .03, T * .045); portal.material.uniforms.t.value = T; me.position.y = G + 1 + 0; head.rotation.y = walking ? 0 : mouse.sx * .5; head.rotation.x = mouse.sy * .2; arms[0].rotation.x = Math.sin(T * 1.6) * .08; arms[1].rotation.z = here === 'home' ? 2.5 + Math.sin(T * 7) * .28 * Math.max(0, Math.sin(T * .7)) : .06; if (here !== 'home') arms[1].rotation.z = .06;
  book.position.y = G + 3.6 + Math.sin(T * 1.3) * .16; book.rotation.y = Math.sin(T * .5) * .12; beam.material.opacity = .28 + Math.sin(T * 2) * .06;
  cl.forEach((c, i) => clouds.setMatrixAt(i, M.compose(po.set((c.x + T * 1.1 + 200) % 420 - 160, c.y, c.z), q, sc.set(c.w, 2.2, c.d)))); clouds.instanceMatrix.needsUpdate = true; clouds.visible = camera.position.y < 50;   // looking down from above, they would only hide the village
  for (let i = 0; i < FN; i++) { const s = spots[i * 7 % spots.length], life = (T * (.7 + i % 5 * .12) + i * .37) % 1, w = (1 - life) * .78; po.set(s[0] + Math.sin(i * 9 + T * 2) * .25, s[1] + life * 2.1, s[2] + Math.cos(i * 5 + T * 2) * .25); flames.setMatrixAt(i, M.compose(po, q, sc.setScalar(Math.max(.01, w)))); flames.setColorAt(i, col.setRGB(3.2 - life, 1.5 - life * 1.25, .35 - life * .3)); } flames.instanceMatrix.needsUpdate = flames.instanceColor.needsUpdate = true;
  for (let i = 0; i < 60; i++) { const s = spots[i * 13 % spots.length], life = (T * .13 + i * .17) % 1; smoke.setMatrixAt(i, M.compose(po.set(s[0] + life * 5, s[1] + 2 + life * 14, s[2] - life * 3), q, sc.setScalar(.3 + Math.sin(life * Math.PI) * .9))); } smoke.instanceMatrix.needsUpdate = true;
  motes.forEach((m, i) => { const l = (T * m.s * .4 + i * .13) % 1; mote.setMatrixAt(i, M.compose(po.set(74.5 + Math.sin(m.a) * 3, G + 1 + (i % 9) * .85 + l, 90.5 + (1 - l) * 3 * Math.cos(m.a)), q, sc.setScalar(1 - l))); }); mote.instanceMatrix.needsUpdate = true;
  sheep.forEach((s, i) => { const u = s.userData; u.go = Math.sin(T * .35 + i * 2) > .1; if (u.go && !calm) { u.a += Math.sin(T * .6 + i * 5) * dt * .9; const x = s.position.x + Math.sin(u.a) * dt * 1.1, z = s.position.z + Math.cos(u.a) * dt * 1.1, y = ground(Math.floor(x), Math.floor(z)) + 1; if (Math.hypot(x - u.x, z - u.z) < 7 && Math.abs(y - s.position.y) < 1.2 && z > 74) { s.position.set(x, s.position.y + (y - s.position.y) * .2, z); } else u.a += .12; s.rotation.y = u.a; } u.legs.forEach((l, k) => l.rotation.x = u.go ? Math.sin(T * 7 + (k % 3 ? 3.14 : 0)) * .5 : 0); });
  for (let i = 0; i < 80; i++) { const b = bits[i]; if (b && (b.t -= dt) > 0) { b.v.y -= 14 * dt; b.p.addScaledVector(b.v, dt); chip.setMatrixAt(i, M.compose(b.p, q, sc.setScalar(Math.min(1, b.t * 2)))); chip.setColorAt(i, b.c); } else chip.setMatrixAt(i, M.compose(po.set(0, -50, 0), q, sc.setScalar(.01))); } chip.instanceMatrix.needsUpdate = true; if (chip.instanceColor) chip.instanceColor.needsUpdate = true;
  glows[1].intensity = glows[1].userData.i * (.8 + Math.sin(T * 9) * .1 + Math.sin(T * 23) * .1); glows[2].intensity = glows[3].intensity = 26 * Math.min(1.4, cur.glow / 1.6);
  if (frames % (level > 1 ? 4 : 2) === 0 || frames < 5) sun.shadow.needsUpdate = true;
  composer.render(dt); ui.labels(p => { po.set(...p).project(camera); return po.z < 1 ? [(po.x * .5 + .5) * innerWidth, (.5 - po.y * .5) * innerHeight] : null; });
}
const ui = makeUI({ A: tex.A, fly, walk, setTime, mine, place, press, pan, icon, isWalking: () => walking, touch, calm, canvas });
await step(97, 'Loading the last chunks'); renderer.compile(scene, camera); composer.render(); await step(100, 'Done');
renderer.setAnimationLoop(frame); ui.ready(); window.__craft = { stats, P, STOPS, setTime, fly };

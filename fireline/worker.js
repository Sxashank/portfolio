import { play, total, CAMERAS } from './sim.js';
onmessage = ({ data: { seed, cam } }) => postMessage(Object.fromEntries(['full', 'step', 'equal'].map(n => [n, total(play(seed, CAMERAS[cam], n))])));

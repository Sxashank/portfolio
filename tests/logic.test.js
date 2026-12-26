import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalize, similarity, trip } from '../src/lib/logic.js';
// expected.json was produced by the original Python functions
const x = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url)));
test('typo clean-up and similarity match Meenmora', () => {
  for (const c of x.notes) { assert.equal(normalize(c.a), c.norm); assert.ok(Math.abs(similarity(c.a, c.b) - c.ratio) < 1e-9, c.a); }
});
test('trip maths matches the case study script', () => {
  for (const c of x.trips) { const r = trip(c.in); assert.ok(Math.abs(r.net - c.net) < .006); assert.ok(Math.abs(r.perHour - c.perHour) < .006); }
});

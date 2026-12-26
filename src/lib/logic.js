// Ports of code from two of my repos. tests/ checks both against the Python originals.

// Meenmora, backend/main.py: normalize_typos + fuzzy_ratio
const TYPOS = [
  [/pass+w+[oa]+r+d/gi, 'password'], [/pass+w+r+d/gi, 'password'], [/passw+ord/gi, 'password'],
  [/pa+s+word/gi, 'password'], [/pass+w+r+o+d/gi, 'password'], [/pass+o+w+r+d/gi, 'password'],
  [/w+i*f+i*/gi, 'wifi'], [/cof+e+/gi, 'coffee'], [/em+a+il/gi, 'email'], [/ph+o+ne/gi, 'phone'],
  [/addr+e+s+/gi, 'address'], [/schedu+le/gi, 'schedule'], [/meet+in+g/gi, 'meeting'],
  [/dead+lin+e/gi, 'deadline'], [/pass+word/gi, 'password'],
];
export const THRESHOLD = 0.75;
export const normalize = s => TYPOS.reduce((t, [re, to]) => t.replace(re, to), s).replace(/(.)\1{2,}/g, '$1$1');

// Python's difflib.SequenceMatcher ratio, for strings under 200 characters
function matched(a, b, alo, ahi, blo, bhi) {
  let bi = alo, bj = blo, size = 0, prev = {};
  for (let i = alo; i < ahi; i++) {
    const row = {};
    for (let j = blo; j < bhi; j++) if (a[i] === b[j]) {
      const k = row[j] = (prev[j - 1] || 0) + 1;
      if (k > size) { bi = i - k + 1; bj = j - k + 1; size = k; }
    }
    prev = row;
  }
  return size ? size + matched(a, b, alo, bi, blo, bj) + matched(a, b, bi + size, ahi, bj + size, bhi) : 0;
}
export function similarity(x, y) {
  const a = [...normalize(x).toLowerCase()], b = [...normalize(y).toLowerCase()];
  return a.length + b.length ? 2 * matched(a, b, 0, a.length, 0, b.length) / (a.length + b.length) : 1;
}

// case-study, trip_profitability.py: estimate
export function trip({ fare, commission, pickup, distance, minutes, fuel, mileage = 25, wearPerKm = 1.5 }) {
  const km = pickup + distance;
  const fuelCost = km / mileage * fuel, wear = km * wearPerKm, fee = fare * commission / 100;
  const net = fare - fuelCost - wear - fee;
  return { fuelCost, wear, fee, net, perHour: net / (minutes / 60) };
}

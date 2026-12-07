// Lentera — The Lighthouse Keeper's Last Night.
// One clear job: a tiny seeded random-number generator (mulberry32) so rain, gulls
// and waves look the same on every run with the same seed, including screenshots.

/** A deterministic generator: the same seed always gives the same stream. */
export function createRandom(seed) {
  let value = seed >>> 0;
  return function next() {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one of `items` using `random`. */
export function pick(random, items) {
  return items[Math.floor(random() * items.length)];
}

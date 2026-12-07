// Lantern of the Last Tide — a tiny seeded random generator.
// One job: deterministic scatter (stars, sparks, waves) so every run paints the same sky.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic scatter of `count` points inside a rectangle, from one seed. */
export function scatter(seed, count, x, y, w, h) {
  const rand = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({ x: x + rand() * w, y: y + rand() * h, r: 0.6 + rand() * 1.8, a: 0.35 + rand() * 0.65 });
  }
  return points;
}

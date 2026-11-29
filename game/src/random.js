// A small seeded random source, so a fixed seed always deals the same night.
export function createRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** A whole-number roll in [min, max) from the seeded source. */
export function rollInt(random, min, max) {
  return min + Math.floor(random() * (max - min));
}

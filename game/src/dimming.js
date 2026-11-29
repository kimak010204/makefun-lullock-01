// Dimming: the sky darkens smoothly, one soft step per settled ring, and
// never jumps. The dim level eases toward its target, so the light fades
// the way evening does — gradually, without a sudden change.
export function createDimming() {
  return { level: 0, target: 0 };
}

/** The dim target for a dial: a third of the way dark per settled ring. */
export function dimTargetForSettled(settledCount, ringCount) {
  return (settledCount / ringCount) * 0.9;
}

/** Ease the dim level toward the target for this frame's seconds. */
export function stepDimming(dimming, settledCount, ringCount, dt) {
  dimming.target = dimTargetForSettled(settledCount, ringCount);
  const rate = 0.45;
  dimming.level += (dimming.target - dimming.level) * Math.min(1, rate * dt * 3);
  if (Math.abs(dimming.target - dimming.level) < 0.001) dimming.level = dimming.target;
}

/** Blend two hex colours by amount 0..1. */
export function blendHex(first, second, amount) {
  const parse = (hex) => [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
  const a = parse(first);
  const b = parse(second);
  const mix = a.map((value, index) => Math.round(value + (b[index] - value) * amount));
  return `rgb(${mix[0]}, ${mix[1]}, ${mix[2]})`;
}

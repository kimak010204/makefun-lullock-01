// The night dial: three slow rings the player turns until each one settles.
// One session is one dial. A ring settles when its moonlit wedge comes home
// to the marker at the top; a settled ring locks softly in place and the sky
// dims one step. Nothing here hurries, counts down or ends badly.
import { RINGS, SETTLE_TOLERANCE_DEG, START_OFFSETS_DEG, TURN_SPEED_DEG } from './config.js';

export const PHASE_TURNING = 'turning';
export const PHASE_BREATHING = 'breathing';
export const PHASE_GOODNIGHT = 'goodnight';

/** Wrap an angle to the range -180..180 degrees. */
export function wrapDegrees(angle) {
  let value = angle % 360;
  if (value > 180) value -= 360;
  if (value < -180) value += 360;
  return value;
}

/** A fresh night dial: rings start turned away from home, none settled. */
export function createNightDial() {
  return {
    rings: RINGS.map((ring, index) => ({
      angle: START_OFFSETS_DEG[index],
      settled: false,
      home: 0,
    })),
    selected: 0,
    settledCount: 0,
    phase: PHASE_TURNING,
    breathTime: 0,
  };
}

/** Turn the chosen ring gently, in degrees per second, and settle it if it comes home. */
export function turnRing(dial, index, degreesPerSecond, dt) {
  const ring = dial.rings[index];
  if (!ring || ring.settled || dial.phase !== PHASE_TURNING) return false;
  ring.angle = wrapDegrees(ring.angle + degreesPerSecond * dt);
  if (Math.abs(wrapDegrees(ring.angle - ring.home)) <= SETTLE_TOLERANCE_DEG) {
    ring.angle = ring.home;
    ring.settled = true;
    dial.settledCount += 1;
    if (dial.settledCount >= dial.rings.length) {
      dial.phase = PHASE_BREATHING;
      dial.breathTime = 0;
    }
    return true;
  }
  return false;
}

/** Steer the selected ring at the dial's gentle pace. */
export function steerSelectedRing(dial, direction, dt) {
  return turnRing(dial, dial.selected, direction * TURN_SPEED_DEG, dt);
}

/** Choose which ring the keys and drags turn. */
export function selectRing(dial, index) {
  dial.selected = Math.max(0, Math.min(dial.rings.length - 1, index));
}

/** Advance the breathing cue; after the slow breaths the night closes. */
export function stepBreathing(dial, dt, breathSeconds) {
  if (dial.phase !== PHASE_BREATHING) return;
  dial.breathTime += dt;
  if (dial.breathTime >= breathSeconds) dial.phase = PHASE_GOODNIGHT;
}

/** Begin a fresh night, as if the player had just arrived. */
export function restDial(dial) {
  const fresh = createNightDial();
  dial.rings = fresh.rings;
  dial.selected = fresh.selected;
  dial.settledCount = fresh.settledCount;
  dial.phase = fresh.phase;
  dial.breathTime = fresh.breathTime;
}

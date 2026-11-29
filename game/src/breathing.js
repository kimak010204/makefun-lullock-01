// The closing breathing cue: slow breaths in and out, then good night.
// One breath is a long inhale and a long exhale, paced for a tired adult.
import { BREATH_COUNT, BREATH_HALF_SECONDS } from './config.js';

/** The whole cue, in seconds: three slow breaths, in and out. */
export function breathingTotalSeconds() {
  return BREATH_COUNT * BREATH_HALF_SECONDS * 2;
}

/** Which breath (1-based) the cue is on, from elapsed seconds. */
export function breathNumber(elapsed) {
  return Math.min(BREATH_COUNT, Math.floor(elapsed / (BREATH_HALF_SECONDS * 2)) + 1);
}

/** True while the cue is asking for a breath in, false while breathing out. */
export function breathingIn(elapsed) {
  const withinBreath = elapsed % (BREATH_HALF_SECONDS * 2);
  return withinBreath < BREATH_HALF_SECONDS;
}

/** How far through the current inhale or exhale, 0..1. */
export function breathProgress(elapsed) {
  const withinBreath = elapsed % (BREATH_HALF_SECONDS * 2);
  if (withinBreath < BREATH_HALF_SECONDS) return withinBreath / BREATH_HALF_SECONDS;
  return (withinBreath - BREATH_HALF_SECONDS) / BREATH_HALF_SECONDS;
}

/** The words the cue shows, with the breath number, for the elapsed seconds. */
export function breathWords(elapsed) {
  const number = breathNumber(elapsed);
  if (breathingIn(elapsed)) return { line: 'Breathe in…', small: `Slow breath ${number} of ${BREATH_COUNT}` };
  return { line: 'Breathe out…', small: `Slow breath ${number} of ${BREATH_COUNT}` };
}

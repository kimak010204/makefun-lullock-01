// The screenshot scenes behind ?shot=start|play|dusk|breathe. Each one plays
// the real rules forward from a fresh dial for a fixed number of steps, with
// a simple autopilot that turns the chosen ring gently toward home, so the
// frame is what a real session looks like and the same seed always gives
// the same frame.
import { STEP } from './config.js';
import { PHASE_BREATHING, createNightDial, turnRing } from './puzzle.js';
import { createDimming, stepDimming } from './dimming.js';
import { SCREEN_BREATHING, SCREEN_TURNING, SCREEN_WELCOME } from './render.js';

const SAMPLE = 1 / 30;

/** Turn ring `index` home, one gentle step at a time, until it settles. */
function settleRingByAutopilot(dial, dimming, index) {
  for (let step = 0; step < 6000; step += 1) {
    const ring = dial.rings[index];
    if (ring.settled) break;
    const gap = ((ring.home - ring.angle + 540) % 360) - 180;
    const direction = gap > 0 ? 1 : -1;
    turnRing(dial, index, direction * 30, SAMPLE);
    stepDimming(dimming, dial.settledCount, dial.rings.length, SAMPLE);
  }
}

/**
 * Set the dial to the named scene (start, play, dusk or breathe; any other
 * name is start) and return the screen to draw over it.
 */
export function stageShot(name, dial, dimming) {
  const fresh = createNightDial();
  dial.rings = fresh.rings;
  dial.selected = fresh.selected;
  dial.settledCount = fresh.settledCount;
  dial.phase = fresh.phase;
  dial.breathTime = fresh.breathTime;
  dimming.level = 0;
  dimming.target = 0;

  if (name === 'play') {
    settleRingByAutopilot(dial, dimming, 0);
    stepDimming(dimming, dial.settledCount, dial.rings.length, 4);
    dial.selected = 1;
    return { screen: SCREEN_TURNING };
  }
  if (name === 'dusk') {
    settleRingByAutopilot(dial, dimming, 0);
    settleRingByAutopilot(dial, dimming, 1);
    stepDimming(dimming, dial.settledCount, dial.rings.length, 8);
    dial.selected = 2;
    return { screen: SCREEN_TURNING };
  }
  if (name === 'breathe') {
    settleRingByAutopilot(dial, dimming, 0);
    settleRingByAutopilot(dial, dimming, 1);
    settleRingByAutopilot(dial, dimming, 2);
    dimming.level = 0.9;
    dimming.target = 0.9;
    dial.phase = PHASE_BREATHING;
    dial.breathTime = 2.5;
    return { screen: SCREEN_BREATHING };
  }
  for (let index = 0; index < 5 / STEP; index += 1) {
    stepDimming(dimming, dial.settledCount, dial.rings.length, STEP);
  }
  return { screen: SCREEN_WELCOME };
}

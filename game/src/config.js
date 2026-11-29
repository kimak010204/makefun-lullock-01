// Every tuning number and colour for Lullock lives here, in one place.
// The scene is drawn on a fixed 1280 by 720 logical field; the renderer
// scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The three rings of the night dial, outside in. */
export const RINGS = [
  { radius: 232, thickness: 48, toneA: '#8fa3c8', toneB: '#6d7fa8', moonTone: '#f2d98c' },
  { radius: 172, thickness: 48, toneA: '#7c8fb8', toneB: '#5f719e', moonTone: '#f2d98c' },
  { radius: 112, thickness: 48, toneA: '#6a7eae', toneB: '#54688f', moonTone: '#f2d98c' },
];

/** How far, in degrees, a ring may sit from its home angle and still settle. */
export const SETTLE_TOLERANCE_DEG = 14;

/** The gentle turning pace, in degrees per second, for keys and drags. */
export const TURN_SPEED_DEG = 42;

/** How long, in seconds, one slow breath in or out lasts. */
export const BREATH_HALF_SECONDS = 5;

/** How many slow breaths close a session. */
export const BREATH_COUNT = 3;

/** The starting offsets of the rings, in degrees, for the fixed seed. */
export const START_OFFSETS_DEG = [-68, 54, -38];

export const PALETTE = {
  skyBrightTop: '#33406b',
  skyBrightBottom: '#8ba0c9',
  skyDarkTop: '#070b1d',
  skyDarkBottom: '#1a2342',
  hill: '#2c3550',
  hillDark: '#121830',
  moon: '#f6e7b2',
  moonGlow: '#f2d98c',
  text: '#f4f1e6',
  textSoft: '#c9cfdf',
  marker: '#f2d98c',
  panel: '#232c47',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

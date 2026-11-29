// Boot and the one loop: input is read every frame, the dial advances in
// fixed 1/60 s steps, the sky dims smoothly toward its target, and the
// renderer paints what is there. A session moves through four screens:
// welcome, turning, breathing and good night — never hurried, never loud.
//
// ?shot=start|play|dusk|breathe stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { breathingTotalSeconds } from './breathing.js';
import { createDimming, stepDimming } from './dimming.js';
import { ACTION_AGAIN, ACTION_BEGIN, ACTION_MUTE, createNightInput, keyDirection, takeActions, takeDragTurn } from './input.js';
import { PHASE_BREATHING, PHASE_GOODNIGHT, createNightDial, restDial, stepBreathing, steerSelectedRing, turnRing } from './puzzle.js';
import { createRenderer, drawScene, SCREEN_BREATHING, SCREEN_GOODNIGHT, SCREEN_TURNING, SCREEN_WELCOME } from './render.js';
import { createSoftSound, playBreathHum, playSettleChime, toggleMuted, wakeSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const dial = createNightDial();
const dimming = createDimming();
const renderer = createRenderer(canvas);
const sound = createSoftSound();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, dial, dimming);
  let painted = 0;
  function paint() {
    drawScene(renderer, { screen: scene.screen, dial, dimming, muted: sound.muted });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createNightInput(canvas, dial);
  let screen = SCREEN_WELCOME;
  let accumulator = 0;
  let last = performance.now();
  let humPlayedFor = -1;

  function beginTurning() {
    screen = SCREEN_TURNING;
    announce('Turning the night dial. Turn a ring gently until its golden wedge rests at the top.');
  }

  function handleActions() {
    const actions = takeActions(input);
    if (actions & ACTION_MUTE) {
      const muted = toggleMuted(sound);
      announce(muted ? 'Sound hushed.' : 'Sound awake.');
    }
    if (actions & ACTION_AGAIN && screen === SCREEN_GOODNIGHT) {
      restDial(dial);
      dimming.level = 0;
      dimming.target = 0;
      humPlayedFor = -1;
      screen = SCREEN_TURNING;
      announce('Another slow night begins.');
      return;
    }
    if (actions & ACTION_BEGIN) {
      wakeSound(sound);
      if (screen === SCREEN_WELCOME) beginTurning();
      else if (screen === SCREEN_GOODNIGHT) {
        restDial(dial);
        dimming.level = 0;
        dimming.target = 0;
        humPlayedFor = -1;
        screen = SCREEN_TURNING;
      }
    }
  }

  function step() {
    stepDimming(dimming, dial.settledCount, dial.rings.length, STEP);
    if (screen !== SCREEN_TURNING) {
      if (screen === SCREEN_BREATHING) {
        const breathIndex = Math.floor(dial.breathTime / 10);
        if (breathIndex !== humPlayedFor) {
          humPlayedFor = breathIndex;
          playBreathHum(sound, dimming.level);
        }
        stepBreathing(dial, STEP, breathingTotalSeconds());
        if (dial.phase === PHASE_GOODNIGHT) {
          screen = SCREEN_GOODNIGHT;
          announce('Good night. The night dial is settled.');
        }
      }
      return;
    }
    const direction = keyDirection(input);
    if (direction !== 0) {
      wakeSound(sound);
      if (steerSelectedRing(dial, direction, STEP)) {
        playSettleChime(sound, dimming.level, dial.settledCount - 1);
        announce(dial.settledCount === dial.rings.length ? 'All rings settled. Breathe slowly now.' : 'A ring settled. The sky grows darker.');
      }
    }
    const drag = takeDragTurn(input);
    if (drag !== 0) {
      wakeSound(sound);
      if (turnRing(dial, dial.selected, drag / STEP, STEP)) {
        playSettleChime(sound, dimming.level, dial.settledCount - 1);
        announce(dial.settledCount === dial.rings.length ? 'All rings settled. Breathe slowly now.' : 'A ring settled. The sky grows darker.');
      }
    }
    if (dial.phase === PHASE_BREATHING) {
      screen = SCREEN_BREATHING;
      humPlayedFor = -1;
      announce('All rings settled. Breathe in slowly, and out.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    drawScene(renderer, { screen, dial, dimming, muted: sound.muted });
  }

  announce('Lullock. Press Space or click to begin turning the night dial.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

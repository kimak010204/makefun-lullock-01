// Input: the mouse drags a ring around the dial, and the arrow keys turn the
// chosen ring at the same gentle pace. Nothing here is fast or twitchy.
import { RINGS } from './config.js';
import { selectRing, wrapDegrees } from './puzzle.js';

const DIAL_X = 640;
const DIAL_Y = 372;

export const ACTION_BEGIN = 1;
export const ACTION_MUTE = 2;
export const ACTION_AGAIN = 4;

export function createNightInput(canvas, dial) {
  const input = {
    leftHeld: false,
    rightHeld: false,
    dragRing: -1,
    dragAngle: 0,
    dragDelta: 0,
    actions: 0,
  };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    return { angle: Math.atan2(y - DIAL_Y, x - DIAL_X), radius: Math.hypot(x - DIAL_X, y - DIAL_Y) };
  }

  function ringAtRadius(radius) {
    let best = -1;
    let bestDistance = Infinity;
    RINGS.forEach((spec, index) => {
      const distance = Math.abs(radius - spec.radius);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    return bestDistance <= 60 ? best : -1;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = pointerAngle(event);
    const ring = ringAtRadius(point.radius);
    if (ring >= 0 && !dial.rings[ring].settled) {
      input.dragRing = ring;
      input.dragAngle = point.angle;
      selectRing(dial, ring);
    } else {
      input.actions |= ACTION_BEGIN;
    }
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (input.dragRing < 0) return;
    const point = pointerAngle(event);
    const delta = wrapDegrees(((point.angle - input.dragAngle) * 180) / Math.PI);
    input.dragDelta += delta;
    input.dragAngle = point.angle;
  });

  function endDrag() {
    input.dragRing = -1;
    input.dragDelta = 0;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      input.leftHeld = true;
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      input.rightHeld = true;
      event.preventDefault();
    } else if (event.key === 'ArrowUp') {
      selectRing(dial, dial.selected - 1);
      event.preventDefault();
    } else if (event.key === 'ArrowDown') {
      selectRing(dial, dial.selected + 1);
      event.preventDefault();
    } else if (event.key === ' ' || event.key === 'Enter') {
      input.actions |= ACTION_BEGIN;
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      input.actions |= ACTION_MUTE;
    } else if (event.key === 'r' || event.key === 'R') {
      input.actions |= ACTION_AGAIN;
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') input.leftHeld = false;
    if (event.key === 'ArrowRight') input.rightHeld = false;
  });

  return input;
}

/** The turning direction the held keys ask for: -1, 0 or 1. */
export function keyDirection(input) {
  if (input.leftHeld && !input.rightHeld) return -1;
  if (input.rightHeld && !input.leftHeld) return 1;
  return 0;
}

/** Take and clear the drag's accumulated turn, in degrees, for this frame. */
export function takeDragTurn(input) {
  const delta = input.dragDelta;
  input.dragDelta = 0;
  return delta;
}

/** Take and clear the queued one-off actions. */
export function takeActions(input) {
  const actions = input.actions;
  input.actions = 0;
  return actions;
}

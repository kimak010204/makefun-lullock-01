// Rendering: everything the player sees is drawn here, in code — a moonlit
// sky, soft hills, and the three rings of the night dial. The palette stays
// calm and low-contrast, and stays readable as the scene darkens.
import { FIELD, FONT, PALETTE, RINGS } from './config.js';
import { blendHex } from './dimming.js';
import { breathProgress, breathWords, breathingIn } from './breathing.js';

export const SCREEN_WELCOME = 'welcome';
export const SCREEN_TURNING = 'turning';
export const SCREEN_BREATHING = 'breathing';
export const SCREEN_GOODNIGHT = 'goodnight';

const DIAL_X = 640;
const DIAL_Y = 372;
const WEDGES = 8;

/** The stars of the night, fixed so the sky never jumps between frames. */
function starField() {
  const stars = [];
  let seed = 1234567;
  for (let index = 0; index < 90; index += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const x = (seed / 4294967296) * FIELD.width;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const y = (seed / 4294967296) * 420;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    stars.push({ x, y, size: 1 + (seed / 4294967296) * 1.8 });
  }
  return stars;
}

const STARS = starField();

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  return { canvas, context };
}

function fitCanvas(renderer) {
  const canvas = renderer.canvas;
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const scale = Math.min(width / FIELD.width, height / FIELD.height);
  const offsetX = (width - FIELD.width * scale) / 2;
  const offsetY = (height - FIELD.height * scale) / 2;
  return { scale, offsetX, offsetY };
}

function drawSky(context, dim) {
  const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, blendHex(PALETTE.skyBrightTop, PALETTE.skyDarkTop, dim));
  gradient.addColorStop(1, blendHex(PALETTE.skyBrightBottom, PALETTE.skyDarkBottom, dim));
  context.fillStyle = gradient;
  context.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const star of STARS) {
    context.globalAlpha = 0.15 + 0.8 * dim;
    context.fillStyle = '#f4f1e6';
    context.beginPath();
    context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawHills(context, dim) {
  context.fillStyle = blendHex(PALETTE.hill, PALETTE.hillDark, dim);
  context.beginPath();
  context.moveTo(0, 640);
  context.quadraticCurveTo(320, 560, 640, 630);
  context.quadraticCurveTo(960, 690, 1280, 600);
  context.lineTo(1280, 720);
  context.lineTo(0, 720);
  context.closePath();
  context.fill();
  context.fillStyle = blendHex('#3a4666', PALETTE.hillDark, dim);
  context.beginPath();
  context.moveTo(0, 690);
  context.quadraticCurveTo(420, 620, 820, 680);
  context.quadraticCurveTo(1080, 710, 1280, 670);
  context.lineTo(1280, 720);
  context.lineTo(0, 720);
  context.closePath();
  context.fill();
}

function drawRing(context, ring, spec, dim, selected) {
  const angleOffset = (ring.angle * Math.PI) / 180;
  const inner = spec.radius - spec.thickness / 2;
  const outer = spec.radius + spec.thickness / 2;
  for (let wedge = 0; wedge < WEDGES; wedge += 1) {
    const start = angleOffset + (wedge * Math.PI * 2) / WEDGES - Math.PI / 2 - Math.PI / WEDGES;
    const end = start + (Math.PI * 2) / WEDGES;
    const isMoonlit = wedge === 0;
    context.beginPath();
    context.arc(DIAL_X, DIAL_Y, outer, start, end);
    context.arc(DIAL_X, DIAL_Y, inner, end, start, true);
    context.closePath();
    if (isMoonlit) {
      context.fillStyle = blendHex(spec.moonTone, '#c9a94e', dim * 0.6);
      context.shadowColor = '#f2d98c';
      context.shadowBlur = ring.settled ? 26 : 8;
    } else {
      context.fillStyle = blendHex(wedge % 2 === 0 ? spec.toneA : spec.toneB, '#2a3350', dim * 0.55);
      context.shadowBlur = 0;
    }
    context.fill();
    context.shadowBlur = 0;
  }
  context.beginPath();
  context.arc(DIAL_X, DIAL_Y, outer, 0, Math.PI * 2);
  context.strokeStyle = selected ? 'rgba(244, 241, 230, 0.9)' : 'rgba(244, 241, 230, 0.25)';
  context.lineWidth = selected ? 3 : 1.5;
  context.stroke();
  if (ring.settled) {
    context.beginPath();
    context.arc(DIAL_X, DIAL_Y, outer + 9, -Math.PI / 2 - 0.12, -Math.PI / 2 + 0.12);
    context.strokeStyle = '#f2d98c';
    context.lineWidth = 4;
    context.stroke();
  }
}

function drawMarker(context, dim) {
  const top = DIAL_Y - (RINGS[0].radius + RINGS[0].thickness / 2) - 4;
  context.fillStyle = blendHex(PALETTE.marker, '#e8c96a', dim * 0.3);
  context.beginPath();
  context.moveTo(DIAL_X - 12, top - 22);
  context.lineTo(DIAL_X + 12, top - 22);
  context.lineTo(DIAL_X, top - 2);
  context.closePath();
  context.fill();
}

function drawCentreMoon(context, dim) {
  const glow = context.createRadialGradient(DIAL_X, DIAL_Y, 10, DIAL_X, DIAL_Y, 110);
  glow.addColorStop(0, 'rgba(246, 231, 178, 0.55)');
  glow.addColorStop(1, 'rgba(246, 231, 178, 0)');
  context.fillStyle = glow;
  context.beginPath();
  context.arc(DIAL_X, DIAL_Y, 110, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = blendHex(PALETTE.moon, '#d9c48a', dim * 0.35);
  context.beginPath();
  context.arc(DIAL_X, DIAL_Y, 58, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = 'rgba(190, 170, 120, 0.5)';
  context.beginPath();
  context.arc(DIAL_X - 18, DIAL_Y - 12, 9, 0, Math.PI * 2);
  context.arc(DIAL_X + 16, DIAL_Y + 14, 6, 0, Math.PI * 2);
  context.fill();
}

function drawText(context, text, x, y, size, colour, weight, align) {
  context.fillStyle = colour;
  context.font = `${weight || 400} ${size}px ${FONT}`;
  context.textAlign = align || 'center';
  context.textBaseline = 'middle';
  context.fillText(text, x, y);
}

function drawSettledDots(context, dial) {
  for (let index = 0; index < dial.rings.length; index += 1) {
    const x = DIAL_X - 36 + index * 36;
    const y = 690;
    context.beginPath();
    context.arc(x, y, 9, 0, Math.PI * 2);
    context.fillStyle = dial.rings[index].settled ? '#f2d98c' : 'rgba(244, 241, 230, 0.35)';
    context.fill();
    if (index === dial.selected) {
      context.beginPath();
      context.arc(x, y, 14, 0, Math.PI * 2);
      context.strokeStyle = 'rgba(244, 241, 230, 0.8)';
      context.lineWidth = 1.5;
      context.stroke();
    }
  }
}

function drawDialScene(renderer, view) {
  const { context } = renderer;
  const { dial } = view;
  const dim = view.dimming.level;
  drawSky(context, dim);
  drawHills(context, dim);
  drawCentreMoon(context, dim);
  dial.rings.forEach((ring, index) => {
    drawRing(context, ring, RINGS[index], dim, view.screen === SCREEN_TURNING && dial.selected === index);
  });
  drawMarker(context, dim);
  drawSettledDots(context, dial);
}

function drawBreathingOrb(context, elapsed) {
  const progress = breathProgress(elapsed);
  const expanding = breathingIn(elapsed);
  const size = expanding ? 92 + 78 * progress : 170 - 78 * progress;
  const glow = context.createRadialGradient(DIAL_X, DIAL_Y, 10, DIAL_X, DIAL_Y, size + 90);
  glow.addColorStop(0, 'rgba(242, 217, 140, 0.85)');
  glow.addColorStop(0.55, 'rgba(180, 200, 240, 0.35)');
  glow.addColorStop(1, 'rgba(180, 200, 240, 0)');
  context.fillStyle = glow;
  context.beginPath();
  context.arc(DIAL_X, DIAL_Y, size + 90, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#f6e7b2';
  context.beginPath();
  context.arc(DIAL_X, DIAL_Y, size, 0, Math.PI * 2);
  context.fill();
  const words = breathWords(elapsed);
  // The cue sits below the orb, in pale lavender on the dark sky — never
  // on the orb itself, so it stays readable even as a small contact-sheet
  // cell. Orb bottom reaches y=542 at full size; the words clear it.
  drawText(context, words.line, DIAL_X, 620, 52, '#e9e6fb', 600);
  drawText(context, words.small, DIAL_X, 675, 22, PALETTE.textSoft, 400);
}

/** Paint the whole scene for the current screen and dim level. */
export function drawScene(renderer, view) {
  const { context } = renderer;
  const frame = fitCanvas(renderer);
  context.save();
  context.translate(frame.offsetX, frame.offsetY);
  context.scale(frame.scale, frame.scale);
  const dim = view.dimming.level;
  if (view.screen === SCREEN_BREATHING || view.screen === SCREEN_GOODNIGHT) {
    context.fillStyle = '#0a0f24';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawSky(context, 1);
    if (view.screen === SCREEN_BREATHING) {
      drawBreathingOrb(context, view.dial.breathTime);
      drawText(context, 'Lullock', DIAL_X, 92, 30, PALETTE.textSoft, 400);
    } else {
      drawText(context, 'Good night', DIAL_X, 300, 64, PALETTE.text, 600);
      drawText(context, 'The night dial is settled and the room is dark.', DIAL_X, 380, 24, PALETTE.textSoft, 400);
      drawText(context, 'Turn a ring again, or press any key, to begin another slow night.', DIAL_X, 420, 24, PALETTE.textSoft, 400);
    }
  } else {
    drawDialScene(renderer, view);
    drawText(context, 'Lullock', 48, 48, 36, PALETTE.text, 600, 'left');
    if (view.screen === SCREEN_WELCOME) {
      drawText(context, 'Turn the night dial, slowly.', DIAL_X, 72, 24, PALETTE.textSoft, 400);
      drawText(context, 'Drag a ring, or use the arrow keys — left and right turn, up and down choose a ring.', DIAL_X, 640, 20, PALETTE.textSoft, 400);
      drawText(context, 'Press Space or click anywhere to begin.', DIAL_X, 668, 20, PALETTE.text, 400);
    } else {
      const hint = view.dial.settledCount === 0
        ? 'Turn a ring gently until its golden wedge rests at the top.'
        : view.dial.settledCount < view.dial.rings.length
          ? `${view.dial.settledCount} ring${view.dial.settledCount > 1 ? 's' : ''} settled — the sky grows darker, the sound grows quieter.`
          : 'All rings settled — the night is deep and still.';
      drawText(context, hint, DIAL_X, 58, 22, PALETTE.textSoft, 400);
      drawText(context, view.muted ? 'Sound hushed · press M to wake it' : 'Sound grows quieter as the night dims · M to hush', DIAL_X, 640, 18, PALETTE.textSoft, 400);
    }
  }
  context.restore();
}

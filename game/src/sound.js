// Sound: soft tones made by WebAudio, nothing else. Every chime gets
// quieter as the night dims, and the breathing cue hums lower still.
// There are no audio files and no network sound of any kind.
export function createSoftSound() {
  return { context: null, muted: false, master: 0.5 };
}

/** Open the audio context on the player's first gentle gesture. */
export function wakeSound(sound) {
  if (sound.context) {
    if (sound.context.state === 'suspended') sound.context.resume();
    return;
  }
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    sound.context = new AudioContextClass();
  } catch {
    sound.context = null;
  }
}

/** How loud a chime is now: full at the bright start, a whisper by dusk. */
export function chimeVolume(dimLevel) {
  return 0.5 * (1 - 0.65 * dimLevel);
}

/** Play one soft chime that fades slowly away, never a sharp note. */
export function playSettleChime(sound, dimLevel, stepIndex) {
  if (sound.muted || !sound.context) return;
  const tones = [523.25, 440.0, 392.0];
  const frequency = tones[Math.min(stepIndex, tones.length - 1)];
  const now = sound.context.currentTime;
  const gain = sound.context.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, chimeVolume(dimLevel)), now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
  const voice = sound.context.createOscillator();
  voice.type = 'sine';
  voice.frequency.setValueAtTime(frequency, now);
  const shimmer = sound.context.createOscillator();
  shimmer.type = 'sine';
  shimmer.frequency.setValueAtTime(frequency * 2, now);
  const shimmerGain = sound.context.createGain();
  shimmerGain.gain.value = 0.18;
  voice.connect(gain);
  shimmer.connect(shimmerGain);
  shimmerGain.connect(gain);
  gain.connect(sound.context.destination);
  voice.start(now);
  shimmer.start(now);
  voice.stop(now + 2.5);
  shimmer.stop(now + 2.5);
}

/** A low, slow hum that opens each breath, softer than any chime. */
export function playBreathHum(sound, dimLevel) {
  if (sound.muted || !sound.context) return;
  const now = sound.context.currentTime;
  const gain = sound.context.createGain();
  const peak = Math.max(0.001, 0.12 * (1 - 0.5 * dimLevel));
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peak, now + 2.2);
  gain.gain.linearRampToValueAtTime(0.0001, now + 4.8);
  const voice = sound.context.createOscillator();
  voice.type = 'sine';
  voice.frequency.setValueAtTime(196.0, now);
  voice.connect(gain);
  gain.connect(sound.context.destination);
  voice.start(now);
  voice.stop(now + 5);
}

/** Hush or unhush every tone. */
export function toggleMuted(sound) {
  sound.muted = !sound.muted;
  return sound.muted;
}

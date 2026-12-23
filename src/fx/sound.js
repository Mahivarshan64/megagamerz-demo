/**
 * Synthesized HUD audio blips (Web Audio API — zero audio file overhead).
 * Off by default. Triggered ONLY on 3D controller button presses.
 * Persists user preference safely in localStorage.
 */

const STORAGE_KEY = 'megagamerz_sfx_enabled';

let enabled = false;
let audioCtx = null;

function readPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writePreference(val) {
  try {
    window.localStorage.setItem(STORAGE_KEY, val ? '1' : '0');
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function ensureContext() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function initSound(toggleButton) {
  enabled = readPreference();
  syncButton(toggleButton);

  if (toggleButton) {
    toggleButton.addEventListener('click', () => {
      enabled = !enabled;
      writePreference(enabled);
      syncButton(toggleButton);
      if (enabled) {
        ensureContext();
        playControllerClick('confirm');
      }
    });
  }
}

function syncButton(btn) {
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(enabled));
  btn.setAttribute('title', enabled ? 'Sound on' : 'Sound off');
  const label = btn.querySelector('.sound-label');
  if (label) {
    label.textContent = enabled ? 'SFX on' : 'SFX off';
  }
}

export function isSoundEnabled() {
  return enabled;
}

/**
 * Plays a crisp, tactile micro-click tailored per controller face button.
 */
export function playControllerClick(buttonId = 'default') {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const pitchMap = {
    triangle: 620,
    square: 520,
    circle: 460,
    cross: 740,
    confirm: 680,
    default: 560
  };

  const now = ctx.currentTime;
  const freq = pitchMap[buttonId] || pitchMap.default;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.42, now + 0.055);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.07, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.07);
}

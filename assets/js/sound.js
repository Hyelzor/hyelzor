/**
 * Optional ambient system. Silent by default, built on demand from WebAudio so
 * there is no audio download and nothing plays without a user gesture.
 */
import { $ } from "./core.js";

const STORAGE_KEY = "hyelzor:volume";

let context = null;
let master = null;
let enabled = false;
let volume = 0.35;

function buildGraph() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return false;

  context = new AudioContext();
  master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);

  // Pad: four detuned voices through a slow low-pass.
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 460;
  filter.Q.value = 1.6;
  filter.connect(master);

  const padGain = context.createGain();
  padGain.gain.value = 0.24;
  padGain.connect(filter);

  [55, 82.41, 110, 164.81].forEach((frequency, index) => {
    const osc = context.createOscillator();
    osc.type = index % 2 === 0 ? "triangle" : "sine";
    osc.frequency.value = frequency;
    osc.detune.value = (index - 1.5) * 7;

    const voice = context.createGain();
    voice.gain.value = 0.16 / (index + 1);
    osc.connect(voice).connect(padGain);
    osc.start();
  });

  // Air: filtered noise so the pad does not feel synthetic.
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) {
    data[index] = (Math.random() * 2 - 1) * 0.4;
  }

  const noise = context.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const noiseFilter = context.createBiquadFilter();
  noiseFilter.type = "bandpass";
  noiseFilter.frequency.value = 880;
  noiseFilter.Q.value = 0.7;

  const noiseGain = context.createGain();
  noiseGain.gain.value = 0.045;

  noise.connect(noiseFilter).connect(noiseGain).connect(master);
  noise.start();

  // Slow movement on the filter keeps the pad alive.
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoGain = context.createGain();
  lfoGain.gain.value = 140;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();

  return true;
}

function targetGain() {
  return enabled ? volume * 0.55 : 0;
}

function applyGain(immediate = false) {
  if (!master || !context) return;
  const now = context.currentTime;
  master.gain.cancelScheduledValues(now);
  if (immediate) master.gain.setValueAtTime(targetGain(), now);
  else master.gain.setTargetAtTime(targetGain(), now, 0.35);
}

function blip(frequency = 880) {
  if (!enabled || !context || !master) return;
  const now = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();

  osc.type = "sine";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

  osc.connect(gain).connect(master);
  osc.start(now);
  osc.stop(now + 0.18);
}

function setUi(on) {
  document.querySelectorAll("[data-sound-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", on ? "Ambient sound: on" : "Ambient sound: off");
    const wrapper = button.closest("[data-sound]");
    if (wrapper) wrapper.dataset.on = String(on);
  });

  const panel = $("[data-sound-panel]");
  if (panel) panel.hidden = !on;
}

async function enable() {
  if (!context && !buildGraph()) return;
  if (context.state === "suspended") await context.resume();
  enabled = true;
  applyGain();
  setUi(true);
}

function disable() {
  enabled = false;
  applyGain();
  setUi(false);
}

export function initSound() {
  const toggles = document.querySelectorAll("[data-sound-toggle]");
  const slider = $("[data-sound-volume]");
  if (!toggles.length) return;

  const stored = Number.parseFloat(window.localStorage.getItem(STORAGE_KEY) || "");
  if (!Number.isNaN(stored)) volume = Math.min(1, Math.max(0, stored));
  if (slider) slider.value = String(Math.round(volume * 100));

  toggles.forEach((button) => {
    button.addEventListener("click", () => {
      if (enabled) disable();
      else enable();
    });
  });

  if (slider) {
    slider.addEventListener("input", () => {
      volume = Number.parseFloat(slider.value) / 100;
      applyGain(true);
      try {
        window.localStorage.setItem(STORAGE_KEY, String(volume));
      } catch (error) {
        /* storage may be unavailable */
      }
    });
  }

  document.addEventListener("click", () => {
    if (enabled) blip(660 + Math.random() * 220);
  });

  document.addEventListener("pointerdown", (event) => {
    const panel = $("[data-sound-panel]");
    if (!panel || panel.hidden) return;
    if (event.target.closest("[data-sound]")) return;
    panel.hidden = true;
  });
}

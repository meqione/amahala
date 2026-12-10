import { getSoundEnabled, setSoundEnabled } from "./xp.js";

let enabled = false;
let context = null;

function getContext() {
  if (!enabled) return null;
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

export function playTinyTone(kind = "click") {
  const audioContext = getContext();
  if (!audioContext) return;

  const frequencies = { click: 520, unlock: 760, toast: 620 };
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = frequencies[kind] ?? frequencies.click;
  gain.gain.setValueAtTime(0.025, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.07);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.07);
}

export function initSound() {
  enabled = getSoundEnabled();
  const toggle = document.querySelector("[data-sound-toggle]");

  if (toggle) {
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.textContent = enabled ? "Sound: on" : "Sound: off";
    toggle.addEventListener("click", () => {
      enabled = !enabled;
      setSoundEnabled(enabled);
      toggle.setAttribute("aria-pressed", String(enabled));
      toggle.textContent = enabled ? "Sound: on" : "Sound: off";
      if (enabled) playTinyTone("unlock");
    });
  }

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.addEventListener("click", (event) => {
      if (event.target.closest("button, a")) playTinyTone("click");
    });
  }
}

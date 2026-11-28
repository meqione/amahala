const STORAGE_KEY = "amahala-sound-enabled-v1";
let enabled = false;
let context = null;

function loadPreference() {
  try {
    enabled = window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    enabled = false;
  }
}

function savePreference() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(enabled));
  } catch {
    // Sound remains usable for this page visit when storage is blocked.
  }
}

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
  loadPreference();
  const toggle = document.querySelector("[data-sound-toggle]");

  if (toggle) {
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.textContent = enabled ? "Sound: on" : "Sound: off";
    toggle.addEventListener("click", () => {
      enabled = !enabled;
      savePreference();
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

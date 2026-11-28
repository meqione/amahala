import { profile } from "../data/profile.js";
import {
  getGameState,
  getXPProgress,
  resetProgress,
  setClassicView,
  unlockEverything,
} from "./xp.js";
import { launchConfetti } from "./confetti.js";
import { showToast, showXPToast } from "./toast.js";

const hud = document.querySelector("[data-game-hud]");
const xpBar = document.querySelector("[data-xp-bar]");
const xpFill = document.querySelector("[data-xp-fill]");
const xpReadout = document.querySelector("[data-xp-readout]");
const levelLabel = document.querySelector("[data-level-label]");
const achievementCount = document.querySelector("[data-achievement-count]");
const classicToggle = document.querySelector("[data-classic-toggle]");

function getInitials(name) {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function renderHUD() {
  const progress = getXPProgress();
  const state = getGameState();
  const isMaxLevel = progress.level === 7;

  document.querySelector("[data-player-initials]").textContent = getInitials(profile.name);
  document.querySelector("[data-player-name]").textContent = profile.name;
  levelLabel.textContent = `LV ${progress.level}`;
  xpReadout.textContent = isMaxLevel
    ? `${progress.xp} / ${progress.nextLevelXP} XP MAX`
    : `${progress.xp} / ${progress.nextLevelXP} XP`;
  xpBar.setAttribute(
    "aria-valuemin",
    String(isMaxLevel ? 0 : progress.currentLevelXP),
  );
  xpBar.setAttribute("aria-valuemax", String(progress.nextLevelXP));
  xpBar.setAttribute("aria-valuenow", String(progress.xp));
  xpFill.style.width = `${progress.progress}%`;
  achievementCount.textContent = `${progress.achievements} / ${progress.achievementTotal}`;
  classicToggle.setAttribute("aria-pressed", String(state.classicView));
}

export function initHUD() {
  if (!hud) return;

  document.querySelector("[data-player-initials]").textContent = getInitials(profile.name);
  document.querySelector("[data-player-name]").textContent = profile.name;
  renderHUD();

  classicToggle.addEventListener("click", () => {
    setClassicView(!getGameState().classicView);
  });

  document.querySelector("[data-reset-progress]").addEventListener("click", () => {
    resetProgress();
    showToast("Progress reset.", "notice");
  });

  document.querySelector("[data-unlock-everything]").addEventListener("click", () => {
    unlockEverything();
  });

  window.addEventListener("xp:change", (event) => {
    renderHUD();
    if (event.detail.amount > 0 && !getGameState().classicView) {
      showXPToast(event.detail.amount, event.detail.reason);
    }
  });

  window.addEventListener("level:up", (event) => {
    showToast(`Level ${event.detail.level} reached.`, "level");
    launchConfetti();
  });

  window.addEventListener("game:viewchange", renderHUD);
  window.addEventListener("game:unlocked", () => showToast("Everything unlocked.", "achievement"));
}
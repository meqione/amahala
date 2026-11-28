import { clearGameState, loadGameState, saveGameState } from "./storage.js";

export const LEVEL_THRESHOLDS = [0, 40, 100, 180, 280, 400, 550];

const DEFAULT_STATE = {
  xp: 0,
  achievements: 0,
  achievementTotal: 0,
  classicView: false,
  firstVisitAwarded: false,
  started: false,
  unlockedEverything: false,
  unlockedSkills: [],
};

const savedStateOnLoad = loadGameState();
let state = { ...DEFAULT_STATE, ...(savedStateOnLoad ?? {}) };
state.xp = Number.isFinite(state.xp) ? Math.max(0, state.xp) : 0;
state.achievements = Number.isFinite(state.achievements)
  ? Math.max(0, state.achievements)
  : 0;
state.achievementTotal = Number.isFinite(state.achievementTotal)
  ? Math.max(0, state.achievementTotal)
  : 0;
state.unlockedSkills = Array.isArray(state.unlockedSkills)
  ? [...new Set(state.unlockedSkills.filter((skillId) => typeof skillId === "string"))]
  : [];

export function hasSavedProgressOnLoad() {
  return savedStateOnLoad !== null;
}

export function getGameState() {
  return { ...state };
}

export function getUnlockedSkillIds() {
  return [...state.unlockedSkills];
}

export function unlockSkill(skillId) {
  if (typeof skillId !== "string" || state.unlockedSkills.includes(skillId)) {
    return false;
  }

  state.unlockedSkills.push(skillId);
  saveState();
  window.dispatchEvent(
    new CustomEvent("skill:unlocked", { detail: { skillId } }),
  );
  return true;
}

export function getXPProgress() {
  let level = 1;
  for (let index = 1; index < LEVEL_THRESHOLDS.length; index += 1) {
    if (state.xp < LEVEL_THRESHOLDS[index]) break;
    level = index + 1;
  }

  const currentLevelXP = LEVEL_THRESHOLDS[level - 1];
  const nextLevelXP = LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS.at(-1);
  const progress = level === LEVEL_THRESHOLDS.length
    ? 100
    : ((state.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;

  return {
    level,
    xp: state.xp,
    currentLevelXP,
    nextLevelXP,
    progress: Math.max(0, Math.min(100, progress)),
    achievements: state.achievements,
    achievementTotal: state.achievementTotal,
  };
}

function saveState() {
  saveGameState(state);
}

function dispatchXPChange(amount, reason) {
  window.dispatchEvent(
    new CustomEvent("xp:change", {
      detail: { ...getXPProgress(), amount, reason },
    }),
  );
}

export function addXP(amount, reason = "") {
  if (!Number.isFinite(amount) || amount <= 0) return state.xp;

  const previousXP = state.xp;
  const requestedXP = Math.floor(amount);
  const maximumXP = LEVEL_THRESHOLDS.at(-1);
  state.xp = Math.min(maximumXP, state.xp + requestedXP);
  const gainedXP = state.xp - previousXP;
  if (gainedXP === 0) return state.xp;

  saveState();
  dispatchXPChange(gainedXP, reason);

  for (let index = 1; index < LEVEL_THRESHOLDS.length; index += 1) {
    const threshold = LEVEL_THRESHOLDS[index];
    if (previousXP < threshold && state.xp >= threshold) {
      window.dispatchEvent(
        new CustomEvent("level:up", {
          detail: { level: index + 1, xp: state.xp, reason },
        }),
      );
    }
  }

  return state.xp;
}

export function awardFirstVisitXP() {
  if (state.firstVisitAwarded) return false;
  state.firstVisitAwarded = true;
  saveState();
  addXP(10, "First visit");
  return true;
}

export function setClassicView(enabled) {
  state.classicView = Boolean(enabled);
  saveState();
  window.dispatchEvent(
    new CustomEvent("game:viewchange", { detail: { classicView: state.classicView } }),
  );
}

export function markGameStarted() {
  state.started = true;
  saveState();
}

function resetState({ awardWelcomeXP }) {
  clearGameState();
  state = {
    ...DEFAULT_STATE,
    started: true,
    firstVisitAwarded: !awardWelcomeXP,
  };
  saveState();
  dispatchXPChange(0, "Progress reset");
  if (awardWelcomeXP) awardFirstVisitXP();
}

export function startNewGame() {
  resetState({ awardWelcomeXP: true });
}

export function resetProgress() {
  resetState({ awardWelcomeXP: false });
}

export function unlockEverything() {
  const remainingXP = LEVEL_THRESHOLDS.at(-1) - state.xp;
  if (remainingXP > 0) addXP(remainingXP, "Unlock everything");

  state.achievements = state.achievementTotal;
  state.unlockedEverything = true;
  saveState();
  window.dispatchEvent(new CustomEvent("game:unlocked"));
}
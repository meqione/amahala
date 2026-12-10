import { clearGameState, loadGameState, saveGameState } from "./storage.js";
import { socials } from "../data/socials.js";

export const LEVEL_THRESHOLDS = [0, 40, 100, 180, 280, 400, 550];

const DEFAULT_STATE = {
  xp: 0,
  achievements: 0,
  achievementTotal: 0,
  unlockedAchievements: [],
  claimedQuests: [],
  visitedPages: [],
  openedProjects: [],
  miniGamesCompleted: [],
  easterEggsFound: [],
  clickedPlatforms: [],
  partyLeader: false,
  bossDefeated: false,
  resumeRewardUnlocked: false,
  classicView: false,
  soundEnabled: false,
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
state.soundEnabled = typeof state.soundEnabled === "boolean" ? state.soundEnabled : false;
state.unlockedSkills = Array.isArray(state.unlockedSkills)
  ? [...new Set(state.unlockedSkills.filter((skillId) => typeof skillId === "string"))]
  : [];
for (const key of [
  "unlockedAchievements",
  "claimedQuests",
  "visitedPages",
  "openedProjects",
  "miniGamesCompleted",
  "easterEggsFound",
  "clickedPlatforms",
]) {
  state[key] = Array.isArray(state[key])
    ? [...new Set(state[key].filter((value) => typeof value === "string"))]
    : [];
}

const validPlatformIds = new Set(socials.map(({ id }) => id));
const savedClickedPlatforms = state.clickedPlatforms;
state.clickedPlatforms = savedClickedPlatforms.filter((platformId) => validPlatformIds.has(platformId));
const partyLeaderEligible = state.clickedPlatforms.length >= 3;
const platformProgressChanged =
  state.clickedPlatforms.length !== savedClickedPlatforms.length ||
  state.partyLeader !== partyLeaderEligible;
state.partyLeader = partyLeaderEligible;
if (platformProgressChanged) saveGameState(state);

export function hasSavedProgressOnLoad() {
  return savedStateOnLoad !== null;
}

export function getGameState() {
  return { ...state };
}

export function getSoundEnabled() {
  return state.soundEnabled;
}

export function setSoundEnabled(enabled) {
  state.soundEnabled = Boolean(enabled);
  saveState();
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
  const preservedAchievementTotal = state.achievementTotal;
  clearGameState();
  state = {
    ...DEFAULT_STATE,
    unlockedAchievements: [],
    claimedQuests: [],
    visitedPages: [],
    openedProjects: [],
    miniGamesCompleted: [],
    easterEggsFound: [],
    unlockedSkills: [],
    bossDefeated: false,
    resumeRewardUnlocked: false,
    achievementTotal: preservedAchievementTotal,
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
  state.bossDefeated = true;
  state.resumeRewardUnlocked = true;
  state.unlockedEverything = true;
  saveState();
  window.dispatchEvent(new CustomEvent("game:unlocked"));
}

export function setAchievementTotal(total) {
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  if (state.achievementTotal === safeTotal) return;
  state.achievementTotal = safeTotal;
  saveState();
}

export function getUnlockedAchievementIds() {
  return [...state.unlockedAchievements];
}

export function getClaimedQuestIds() {
  return [...state.claimedQuests];
}

export function getVisitedPages() {
  return [...state.visitedPages];
}

export function getOpenedProjectIds() {
  return [...state.openedProjects];
}

export function claimQuest(questId) {
  if (typeof questId !== "string" || state.claimedQuests.includes(questId)) return false;
  state.claimedQuests.push(questId);
  saveState();
  window.dispatchEvent(new CustomEvent("quest:opened", { detail: { questId } }));
  return true;
}

export function recordVisitedPage(pageName) {
  if (typeof pageName !== "string") return false;
  const normalized = pageName.toLowerCase();
  if (state.visitedPages.includes(normalized)) return false;
  state.visitedPages.push(normalized);
  saveState();
  window.dispatchEvent(new CustomEvent("page:visited", {
    detail: { pageName: normalized, visitedPages: getVisitedPages() },
  }));
  return true;
}

export function recordOpenedProject(projectId) {
  if (typeof projectId !== "string" || state.openedProjects.includes(projectId)) return false;
  state.openedProjects.push(projectId);
  saveState();
  window.dispatchEvent(new CustomEvent("project:recorded", {
    detail: { projectId, openedProjects: getOpenedProjectIds() },
  }));
  return true;
}

export function recordMiniGame(gameId) {
  if (typeof gameId !== "string" || state.miniGamesCompleted.includes(gameId)) return false;
  state.miniGamesCompleted.push(gameId);
  saveState();
  window.dispatchEvent(new CustomEvent("minigame:completed", { detail: { gameId } }));
  return true;
}

export function recordEasterEgg(eggId) {
  if (typeof eggId !== "string" || state.easterEggsFound.includes(eggId)) return false;
  state.easterEggsFound.push(eggId);
  saveState();
  window.dispatchEvent(new CustomEvent("easteregg:found", { detail: { eggId } }));
  return true;
}

export function unlockAchievement(achievementId, xpReward = 0) {
  if (typeof achievementId !== "string" || state.unlockedAchievements.includes(achievementId)) return false;
  state.unlockedAchievements.push(achievementId);
  state.achievements = state.unlockedAchievements.length;
  saveState();
  window.dispatchEvent(new CustomEvent("achievement:unlocked", { detail: { achievementId, xpReward } }));
  if (xpReward > 0) addXP(xpReward, "Achievement unlocked");
  return true;
}

export function isBossDefeated() {
  return Boolean(state.bossDefeated);
}

export function isResumeRewardUnlocked() {
  return Boolean(state.resumeRewardUnlocked);
}

export function unlockBossReward({ skipped = false } = {}) {
  if (state.resumeRewardUnlocked) return false;
  state.resumeRewardUnlocked = true;

  if (!skipped) {
    state.bossDefeated = true;
    state.miniGamesCompleted = [...new Set([...state.miniGamesCompleted, "bug-hunt"])];

    saveState();
    window.dispatchEvent(new CustomEvent("boss:defeated", { detail: { skipped, gameId: "bug-hunt" } }));
    window.dispatchEvent(new CustomEvent("minigame:completed", { detail: { gameId: "bug-hunt", skipped } }));
  } else {
    window.dispatchEvent(new CustomEvent("boss:skipped", { detail: { skipped, gameId: "bug-hunt" } }));
  }

  addXP(skipped ? 10 : 50, skipped ? "Boss skipped" : "Bug Slayer: Boss defeated");
  return true;
}

export function recordPlatformClick(platformId) {
  if (typeof platformId !== "string" || !validPlatformIds.has(platformId)) {
    return { firstClick: false, partyLeader: state.partyLeader };
  }

  if (!state.clickedPlatforms.includes(platformId)) {
    state.clickedPlatforms.push(platformId);
    saveState();
    addXP(5, `Connected on ${platformId}`);

    if (state.clickedPlatforms.length >= 3 && !state.partyLeader) {
      state.partyLeader = true;
      saveState();
      unlockAchievement("party-leader", 15);
      return { firstClick: true, partyLeader: true };
    }

    return { firstClick: true, partyLeader: false };
  }

  return { firstClick: false, partyLeader: state.partyLeader };
}

export function getClickedPlatformIds() {
  return [...state.clickedPlatforms];
}
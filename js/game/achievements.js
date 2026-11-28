import { achievements } from "../data/achievements.js";
import { skills } from "../data/skills.js";
import { quests } from "../data/quests.js";
import {
  getClaimedQuestIds,
  getGameState,
  getOpenedProjectIds,
  getUnlockedAchievementIds,
  getUnlockedSkillIds,
  getVisitedPages,
  setAchievementTotal,
  unlockAchievement,
} from "./xp.js";
import { showAchievementToast } from "./toast.js";

const grid = document.querySelector("[data-achievement-grid]");

function unlock(id) {
  const achievement = achievements.find((item) => item.id === id);
  if (!achievement || !unlockAchievement(id, achievement.xpReward)) return;
  showAchievementToast(achievement.title);
  render();
}

function evaluate() {
  const state = getGameState();

  if (state.started || state.firstVisitAwarded) unlock("first-steps");
  if (getUnlockedSkillIds().length >= 5) unlock("skill-collector");
  if (getClaimedQuestIds().length >= quests.length) unlock("quest-reader");

  const visited = new Set(getVisitedPages());
  if (["index.html", "about.html", "projects.html"].every((page) => visited.has(page))) {
    unlock("explorer");
  }

  const hour = new Date().getHours();
  if (hour >= 22 || hour < 5) unlock("night-owl");
  if (getOpenedProjectIds().length >= 3) unlock("curious-mind");
  if (state.xp >= 40) unlock("level-two");
  if (state.bossDefeated) unlock("bug-slayer");
  if (state.easterEggsFound?.length > 0) unlock("secret-seeker");
  if (state.miniGamesCompleted?.length > 0) unlock("pathfinder");
  if (state.partyLeader || state.clickedPlatforms?.length >= 3) unlock("party-leader");
}

export function render() {
  if (!grid) return;
  const unlocked = new Set(getUnlockedAchievementIds());
  grid.replaceChildren();

  for (const achievement of achievements) {
    const card = document.createElement("article");
    card.className = `achievement-badge ${unlocked.has(achievement.id) ? "is-unlocked" : "is-locked"}`;

    const icon = document.createElement("div");
    icon.className = "achievement-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = unlocked.has(achievement.id) ? achievement.icon : "?";

    const title = document.createElement("h3");
    title.textContent = unlocked.has(achievement.id) ? achievement.title : "Locked";

    const hint = document.createElement("p");
    hint.textContent = unlocked.has(achievement.id)
      ? `${achievement.title} · +${achievement.xpReward} XP`
      : achievement.hint;

    card.append(icon, title, hint);
    grid.append(card);
  }
}

export function initAchievements() {
  if (!grid) return;
  setAchievementTotal(achievements.length);
  render();
  evaluate();
  render();

  window.addEventListener("xp:change", evaluate);
  window.addEventListener("level:up", evaluate);
  window.addEventListener("skill:unlocked", evaluate);
  window.addEventListener("quest:opened", evaluate);
  window.addEventListener("project:recorded", evaluate);
  window.addEventListener("page:visited", evaluate);
  window.addEventListener("minigame:completed", evaluate);
  window.addEventListener("easteregg:found", evaluate);
  window.addEventListener("achievement:unlocked", evaluate);
  window.addEventListener("game:unlocked", () => {
    for (const achievement of achievements) unlockAchievement(achievement.id, 0);
    render();
  });
}

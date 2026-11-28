import { profile } from "../data/profile.js";
import { skills } from "../data/skills.js";
import { quests } from "../data/quests.js";
import { initHUD } from "../game/hud.js";
import { initSkillTree } from "../game/skilltree.js";
import { initQuestLog } from "../game/quests.js";
import { initAchievements } from "../game/achievements.js";
import { initMiniGame } from "../game/minigame.js";
import { initTerminal } from "../game/terminal.js";
import {
  awardFirstVisitXP,
  getGameState,
  hasSavedProgressOnLoad,
  markGameStarted,
  setClassicView,
  startNewGame,
} from "../game/xp.js";

const startScreen = document.querySelector("[data-start-screen]");
const continueButton = document.querySelector("[data-continue-game]");
const gameHUD = document.querySelector("[data-game-hud]");
const gameContent = document.querySelector("[data-game-content]");
const classicResume = document.querySelector("[data-classic-resume]");
const classicControls = document.querySelector("[data-classic-controls]");

function appendElement(parent, tagName, text, className = "") {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) element.className = className;
  parent.append(element);
  return element;
}

function appendList(parent, items) {
  const list = document.createElement("ul");
  for (const item of items) appendElement(list, "li", item);
  parent.append(list);
}

function renderCharacter() {
  const character = document.querySelector("[data-classic-character]");
  character.replaceChildren();
  appendElement(character, "h3", profile.name);
  appendElement(character, "p", profile.tagline, "resume-tagline");
  for (const sentence of profile.about) appendElement(character, "p", sentence);

  appendElement(character, "h3", "Currently");
  appendElement(character, "p", profile.currently);

  appendElement(character, "h3", "Education");
  appendElement(
    character,
    "p",
    `${profile.education.status} at ${profile.education.institution}, ${profile.education.program}. ${profile.education.years}`,
  );

  appendElement(character, "h3", "Interests");
  appendElement(character, "p", profile.interests);
  appendElement(character, "h3", "Fun facts");
  appendList(character, profile.funFacts);

  const links = document.createElement("ul");
  links.className = "resume-links";
  for (const [label, url] of Object.entries(profile.links)) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label === "github" ? "GitHub" : "LinkedIn";
    item.append(link);
    links.append(item);
  }
  character.append(links);
}

function renderSkills() {
  const skillContent = document.querySelector("[data-classic-skills]");
  skillContent.replaceChildren();

  appendElement(skillContent, "h3", "Languages");
  appendList(skillContent, skills.languages.map(({ name, level }) => `${name} ${level}`));
  appendElement(skillContent, "h3", "Areas");
  appendList(skillContent, skills.areas);
  appendElement(skillContent, "h3", "Tools");
  appendList(skillContent, skills.tools);
}

function renderQuests() {
  const questContent = document.querySelector("[data-classic-quests]");
  questContent.replaceChildren();

  for (const quest of quests) {
    appendElement(questContent, "h3", quest.title);
    appendElement(questContent, "p", quest.period, "quest-period");
    appendElement(questContent, "p", quest.description);
    appendElement(questContent, "h4", "Loot: what I learned");
    appendElement(questContent, "p", quest.loot);
  }
}

function renderClassicResume() {
  renderCharacter();
  renderSkills();
  renderQuests();
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function renderCharacterCard() {
  document.querySelector("[data-class-title]").textContent = profile.classTitle;
  document.querySelector("[data-character-name]").textContent = profile.name;
  document.querySelector("[data-character-bio]").textContent =
    profile.about.find((sentence) => !sentence.startsWith("[TODO:")) ??
    "[TODO: Add a short bio.]";

  const photo = document.querySelector("[data-character-photo]");
  const avatar = document.querySelector("[data-character-avatar]");
  photo.alt = `${profile.name} profile photo`;
  document.querySelector("[data-character-initials]").textContent = getInitials(profile.name);

  function showPhotoFallback() {
    photo.hidden = true;
    avatar.hidden = false;
  }

  photo.addEventListener("error", showPhotoFallback, { once: true });
  if (photo.complete && photo.naturalWidth === 0) showPhotoFallback();

  const rootSkills = skills.tree.filter((skill) => skill.requires.length === 0).slice(0, 5);
  const statList = document.querySelector("[data-character-stats]");
  for (const skill of rootSkills) {
    const item = document.createElement("li");
    item.className = "stat-item";

    const labels = document.createElement("div");
    labels.className = "stat-labels";
    appendElement(labels, "span", skill.label);
    appendElement(labels, "span", `LV ${skill.level}/5`);

    const track = document.createElement("div");
    track.className = "stat-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", `${skill.label} game rank`);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "5");
    track.setAttribute("aria-valuenow", String(skill.level));

    const fill = document.createElement("span");
    fill.className = "stat-fill";
    fill.style.setProperty("--stat-width", `${(skill.level / 5) * 100}%`);
    track.append(fill);
    item.append(labels, track);
    statList.append(item);
  }

  const languageList = document.querySelector("[data-character-languages]");
  for (const language of skills.languages) {
    const pill = document.createElement("li");
    pill.className = "chip";
    pill.textContent = `${language.name} ${language.level}`;
    languageList.append(pill);
  }

  const toolList = document.querySelector("[data-character-tools]");
  for (const tool of skills.tools) {
    const chip = document.createElement("li");
    chip.className = "chip";
    chip.textContent = tool;
    toolList.append(chip);
  }

  const statsContainer = document.querySelector(".character-stats");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    statsContainer.classList.add("is-visible");
  } else {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          statsContainer.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    statsObserver.observe(statsContainer);
  }
}

function applyViewMode(classicView) {
  document.body.classList.toggle("classic-view", classicView);
  gameHUD.hidden = classicView;
  gameContent.hidden = classicView;
  classicResume.hidden = !classicView;
  classicControls.hidden = !classicView;
  if (classicView) renderClassicResume();
}

renderCharacterCard();
initSkillTree();
initQuestLog();
initAchievements();
initMiniGame();
initTerminal();
initHUD();

const savedProgressExists = hasSavedProgressOnLoad();
const initialState = getGameState();
if (initialState.classicView) {
  applyViewMode(true);
  awardFirstVisitXP();
} else {
  continueButton.hidden = !savedProgressExists;
  startScreen.showModal();
}

window.addEventListener("game:viewchange", (event) => {
  applyViewMode(event.detail.classicView);
});

document.querySelector("[data-new-game]").addEventListener("click", () => {
  startNewGame();
  markGameStarted();
  setClassicView(false);
  applyViewMode(false);
  startScreen.close();
  awardFirstVisitXP();
});

continueButton.addEventListener("click", () => {
  markGameStarted();
  setClassicView(false);
  applyViewMode(false);
  startScreen.close();
  awardFirstVisitXP();
});

document.querySelector("[data-start-classic]").addEventListener("click", () => {
  setClassicView(true);
  applyViewMode(true);
  startScreen.close();
  awardFirstVisitXP();
});

document.querySelector("[data-return-to-game]").addEventListener("click", () => {
  markGameStarted();
  setClassicView(false);
  applyViewMode(false);
});
import { profile } from "../data/profile.js";
import { skills } from "../data/skills.js";
import { quests } from "../data/quests.js";
import {
  addXP,
  isBossDefeated,
  isResumeRewardUnlocked,
  unlockBossReward,
  unlockAchievement,
} from "./xp.js";
import { launchConfetti } from "./confetti.js";
import { showAchievementToast, showToast } from "./toast.js";

const TARGET_SCORE = 20;
let running = false;
let ended = false;
let score = 0;
let seconds = 30;
let spawnTimer = null;
let countdownTimer = null;
let spawnInterval = 650;

function createResumeReward(container) {
  container.replaceChildren();
  container.className = "resume-reward";

  const heading = document.createElement("div");
  heading.className = "resume-reward-heading";
  const title = document.createElement("h3");
  title.textContent = "Resume Reward";
  const download = document.createElement("a");
  download.className = "button";
  download.href = "assets/docs/resume.pdf";
  download.download = "Maharram-Verdiyev-Resume.pdf";
  download.textContent = "Download PDF";
  heading.append(title, download);

  const print = document.createElement("article");
  print.className = "print-resume";
  print.setAttribute("aria-label", "Printable resume summary");

  const identity = document.createElement("header");
  identity.className = "print-resume-header";
  const name = document.createElement("h2");
  name.textContent = profile.name;
  const tagline = document.createElement("p");
  tagline.textContent = profile.tagline;
  identity.append(name, tagline);

  const education = document.createElement("section");
  const educationTitle = document.createElement("h3");
  educationTitle.textContent = "Education";
  const educationText = document.createElement("p");
  educationText.textContent = `${profile.education.status}: ${profile.education.institution}, ${profile.education.program}. ${profile.education.years}`;
  education.append(educationTitle, educationText);

  const skillsSection = document.createElement("section");
  const skillsTitle = document.createElement("h3");
  skillsTitle.textContent = "Skills";
  const skillsText = document.createElement("p");
  skillsText.textContent = [...skills.areas, ...skills.tools].join(" · ");
  skillsSection.append(skillsTitle, skillsText);

  const languages = document.createElement("section");
  const languagesTitle = document.createElement("h3");
  languagesTitle.textContent = "Languages";
  const languagesText = document.createElement("p");
  languagesText.textContent = skills.languages.map((item) => `${item.name} ${item.level}`).join(" · ");
  languages.append(languagesTitle, languagesText);

  const activities = document.createElement("section");
  const activitiesTitle = document.createElement("h3");
  activitiesTitle.textContent = "Activities";
  const activityList = document.createElement("ul");
  for (const quest of quests) {
    const item = document.createElement("li");
    item.textContent = `${quest.title} — ${quest.period}; ${quest.description}`;
    activityList.append(item);
  }
  activities.append(activitiesTitle, activityList);

  const links = document.createElement("section");
  const linksTitle = document.createElement("h3");
  linksTitle.textContent = "Links";
  const linksList = document.createElement("ul");
  for (const [label, url] of Object.entries(profile.links)) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = url;
    link.textContent = `${label === "github" ? "GitHub" : "LinkedIn"}: ${url}`;
    item.append(link);
    linksList.append(item);
  }
  links.append(linksList);
  links.prepend(linksTitle);

  print.append(identity, education, skillsSection, languages, activities, links);
  container.append(heading, print);
}

function defeatBoss(arena, status, reward, skipped = false) {
  running = false;
  ended = true;
  window.clearInterval(spawnTimer);
  window.clearInterval(countdownTimer);
  arena.querySelectorAll(".bug-target").forEach((target) => target.remove());
  unlockBossReward({ skipped });
  if (!skipped) {
    unlockAchievement("bug-slayer", 0);
    showAchievementToast("Bug Slayer");
  }
  launchConfetti();
  status.textContent = skipped ? "Boss skipped — reward unlocked." : "Boss defeated!";
  arena.classList.add("is-defeated");
  reward.hidden = false;
  createResumeReward(reward);
}

export function initMiniGame() {
  const boss = document.querySelector("[data-boss-fight]");
  if (!boss) return;

  boss.className = "boss-fight";
  const intro = document.createElement("div");
  intro.className = "boss-intro";
  const title = document.createElement("h3");
  title.textContent = "BUG HUNT";
  const instructions = document.createElement("p");
  instructions.textContent = `Squash bugs for +1. Avoid feature decals: they subtract 2. Reach ${TARGET_SCORE} before time expires.`;
  intro.append(title, instructions);

  const hud = document.createElement("div");
  hud.className = "boss-hud";
  const scoreLabel = document.createElement("strong");
  scoreLabel.textContent = "Score: 0";
  const timerLabel = document.createElement("strong");
  timerLabel.textContent = "Time: 30";
  const status = document.createElement("p");
  status.className = "boss-status";
  status.setAttribute("aria-live", "polite");
  hud.append(scoreLabel, timerLabel);

  const arena = document.createElement("div");
  arena.className = "bug-arena";
  arena.setAttribute("role", "group");
  arena.setAttribute("aria-label", "Bug Hunt game arena");

  const controls = document.createElement("div");
  controls.className = "boss-controls";
  const start = document.createElement("button");
  start.type = "button";
  start.className = "button";
  start.textContent = "Start";
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "boss-skip";
  skip.textContent = "Skip boss and unlock reward";
  controls.append(start, skip);

  const reward = document.createElement("div");
  reward.dataset.resumeReward = "";
  reward.hidden = true;

  boss.append(intro, hud, status, arena, controls, reward);

  function stopTimers() {
    window.clearInterval(spawnTimer);
    window.clearInterval(countdownTimer);
  }

  function spawnTarget() {
    if (!running || document.hidden) return;
    const target = document.createElement("button");
    const decoy = Math.random() < 0.28;
    target.type = "button";
    target.className = `bug-target ${decoy ? "is-feature" : "is-bug"}`;
    target.textContent = decoy ? "FEATURE" : "BUG";
    target.setAttribute("aria-label", decoy ? "Feature decoy, subtract 2 points" : "Squash bug, add 1 point");

    const inset = 8;
    target.style.left = `${inset + Math.random() * 84}%`;
    target.style.top = `${inset + Math.random() * 74}%`;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.style.setProperty("--bug-duration", reducedMotion ? "7000ms" : "2800ms");

    target.addEventListener("click", () => {
      if (!running) return;
      score = Math.max(0, score + (decoy ? -2 : 1));
      scoreLabel.textContent = `Score: ${score}`;
      target.remove();
      if (score >= TARGET_SCORE) defeatBoss(arena, status, reward, false);
    });

    arena.append(target);
    window.setTimeout(() => target.remove(), reducedMotion ? 7000 : 2800);
  }

  function startGame() {
    stopTimers();
    arena.replaceChildren();
    arena.classList.remove("is-defeated");
    running = true;
    ended = false;
    score = 0;
    seconds = 30;
    scoreLabel.textContent = "Score: 0";
    timerLabel.textContent = "Time: 30";
    status.textContent = "Hunt started.";
    start.textContent = "Retry";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    spawnInterval = reducedMotion ? 950 : 650;
    spawnTarget();
    spawnTimer = window.setInterval(spawnTarget, spawnInterval);
    countdownTimer = window.setInterval(() => {
      if (document.hidden) return;
      seconds -= 1;
      timerLabel.textContent = `Time: ${seconds}`;
      if (seconds <= 0) {
        running = false;
        stopTimers();
        status.textContent = `Time! Final score: ${score}. Try again or skip.`;
        start.textContent = "Retry";
      }
    }, 1000);
  }

  start.addEventListener("click", startGame);
  skip.addEventListener("click", () => defeatBoss(arena, status, reward, true));
  document.addEventListener("visibilitychange", () => {
    if (!running) return;
    if (document.hidden) {
      stopTimers();
      status.textContent = "Paused while tab is hidden.";
    } else {
      status.textContent = "Resumed.";
      spawnTimer = window.setInterval(spawnTarget, spawnInterval);
      countdownTimer = window.setInterval(() => {
        if (document.hidden) return;
        seconds -= 1;
        timerLabel.textContent = `Time: ${seconds}`;
        if (seconds <= 0) {
          running = false;
          stopTimers();
          status.textContent = `Time! Final score: ${score}. Try again or skip.`;
        }
      }, 1000);
    }
  });

  if (isBossDefeated() || isResumeRewardUnlocked()) {
    arena.classList.add("is-defeated");
    status.textContent = "Boss defeated — reward unlocked.";
    reward.hidden = false;
    start.textContent = "Retry";
    createResumeReward(reward);
  }
}

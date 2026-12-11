import { appendProfileText, profile } from "../data/profile.js";
import { projects } from "../data/projects.js";
import { getGameState, getXPProgress } from "../game/xp.js";

document.querySelector("[data-profile-name]").textContent = profile.name;
document.querySelector("[data-profile-tagline]").textContent = profile.tagline;

const currentlyElement = document.querySelector("[data-profile-currently]");
currentlyElement.replaceChildren();
appendProfileText(currentlyElement, profile.currently);

const aboutContainer = document.querySelector("[data-profile-about]");
for (const sentence of profile.about) {
  const paragraph = document.createElement("p");
  paragraph.textContent = sentence;
  aboutContainer.append(paragraph);
}

const profileImage = document.querySelector("[data-profile-image]");
const profileAvatar = document.querySelector("[data-profile-avatar]");
profileImage.src = profile.photo;
const initials = profile.name
  .split(/\s+/)
  .map((part) => part.charAt(0))
  .join("")
  .slice(0, 2)
  .toUpperCase();

document.querySelector("[data-profile-initials]").textContent = initials;

function showProfileFallback() {
  if (!profileImage.dataset.placeholderLoaded) {
    profileImage.dataset.placeholderLoaded = "true";
    profileImage.src = "assets/images/profile/me.jpg";
    return;
  }

  profileImage.hidden = true;
  profileAvatar.hidden = false;
}

profileImage.addEventListener("error", showProfileFallback);
if (profileImage.complete && profileImage.naturalWidth === 0) {
  showProfileFallback();
}

const featuredProject = projects[0];
const featuredContainer = document.querySelector("[data-featured-project]");
const projectTitle = document.createElement("h3");
const projectDescription = document.createElement("p");
const toolList = document.createElement("ul");

projectTitle.textContent = featuredProject.title;
projectDescription.textContent = featuredProject.description;
toolList.className = "featured-tools";

for (const tool of featuredProject.tools) {
  const item = document.createElement("li");
  item.className = "chip";
  item.textContent = tool;
  toolList.append(item);
}

featuredContainer.append(projectTitle, projectDescription, toolList);
document.querySelector("[data-profile-github]").href = profile.links.github;

function renderPlayerStatus() {
  const progress = getXPProgress();
  const state = getGameState();
  const title = document.querySelector("[data-player-status-title]");
  const copy = document.querySelector("[data-player-status-copy]");
  const bar = document.querySelector("[data-home-xp-bar]");
  const fill = document.querySelector("[data-home-xp-fill]");
  if (!title || !copy || !bar || !fill) return;

  if (!state.started && progress.xp === 0) {
    title.textContent = "Press start";
    copy.textContent = "No progress recorded yet.";
  } else {
    title.textContent = `Level ${progress.level}`;
    copy.textContent = `${progress.xp} XP · ${progress.achievements} achievements`;
  }

  bar.setAttribute("aria-valuemax", String(progress.nextLevelXP));
  bar.setAttribute("aria-valuemin", String(progress.currentLevelXP));
  bar.setAttribute("aria-valuenow", String(progress.xp));
  fill.style.width = `${progress.progress}%`;
}

renderPlayerStatus();
window.addEventListener("xp:change", renderPlayerStatus);
window.addEventListener("game:viewchange", renderPlayerStatus);

const canUseMotion =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canUseMotion && "IntersectionObserver" in window) {
  document.body.classList.add("motion-ready", "cursor-glow");

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );

  for (const element of document.querySelectorAll("[data-reveal]")) {
    revealObserver.observe(element);
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      document.body.style.setProperty("--cursor-x", `${event.clientX}px`);
      document.body.style.setProperty("--cursor-y", `${event.clientY}px`);
    },
    { passive: true },
  );
}
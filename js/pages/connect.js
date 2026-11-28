import { socials } from "../data/socials.js";
import { profile } from "../data/profile.js";
import { recordPlatformClick, getClickedPlatformIds } from "../game/xp.js";

const grid = document.querySelector("[data-social-grid]");
const status = document.querySelector("[data-connect-status]");

function createIcon(platform) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  if (platform === "github") {
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", "M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.31-3.76-1.31-.51-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.61 1.21 3.25.93.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.51 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.28-2.61 5.23-5.1 5.5.4.35.76 1.03.76 2.08v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z");
  } else {
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", "M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.7H4.96V9.12h2.97v9.58ZM6.45 7.81a1.72 1.72 0 1 1 .02-3.44 1.72 1.72 0 0 1-.02 3.44Zm12.25 10.89h-2.96v-4.66c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.74H9.44V9.12h2.84v1.31h.04c.39-.75 1.36-1.55 2.8-1.55 3 0 3.58 1.97 3.58 4.53v5.29Z");
  }
  svg.append(path);
  return svg;
}

function showToast(message) {
  const region = document.querySelector("[data-connect-toast]") ?? document.body;
  const toast = document.createElement("p");
  toast.className = "connect-toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  region.append(toast);
  window.setTimeout(() => toast.remove(), 2400);
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("Copy fallback failed");
}

function renderSocialCard(social) {
  const card = document.createElement("article");
  card.className = "social-card";

  const link = document.createElement("a");
  link.className = "social-card-link";
  link.href = social.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `Open ${social.platform} for ${social.handle} in a new tab`);

  const icon = document.createElement("span");
  icon.className = "social-card-icon";
  icon.append(createIcon(social.id));

  const body = document.createElement("div");
  body.className = "social-card-body";
  const platform = document.createElement("h2");
  platform.textContent = social.platform;
  const handle = document.createElement("p");
  handle.className = "social-card-handle";
  handle.textContent = social.handle;
  const description = document.createElement("p");
  description.textContent = social.description;
  body.append(platform, handle, description);

  const action = document.createElement("span");
  action.className = "button social-card-action";
  action.textContent = `${social.action} ↗`;
  link.append(icon, body, action);

  link.addEventListener("click", () => {
    const result = recordPlatformClick(social.id);
    if (status) status.textContent = `${getClickedPlatformIds().length} of ${socials.length} platforms connected`;
    if (result.firstClick) showToast(`+5 XP · ${social.platform} connected`);
  });

  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "copy-handle";
  copy.textContent = "Copy handle";
  copy.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await copyText(social.handle);
      showToast("Handle copied");
    } catch {
      showToast("Could not copy handle");
    }
  });

  card.append(link, copy);
  return card;
}

async function renderGitHubStats() {
  const card = document.querySelector("[data-github-stats]");
  if (!card) return;
  card.textContent = "Loading GitHub stats…";

  try {
    const response = await fetch("https://api.github.com/users/meqione", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) throw new Error("GitHub API unavailable");
    const data = await response.json();

    const heading = document.createElement("p");
    heading.className = "eyebrow";
    heading.textContent = "GITHUB LIVE";
    const stats = document.createElement("div");
    stats.className = "github-stat-values";
    const repositories = document.createElement("strong");
    repositories.textContent = String(data.public_repos ?? 0);
    const repositoryLabel = document.createElement("span");
    repositoryLabel.textContent = "public repos";
    const followers = document.createElement("strong");
    followers.textContent = String(data.followers ?? 0);
    const followerLabel = document.createElement("span");
    followerLabel.textContent = "followers";
    stats.append(repositories, repositoryLabel, followers, followerLabel);
    card.replaceChildren(heading, stats);
  } catch {
    card.textContent = "GitHub stats are unavailable right now. You can still visit my profile.";
  }
}

const avatar = document.querySelector("[data-connect-avatar]");
avatar.src = "assets/images/profile/me.jpg";
avatar.alt = `${profile.name} player avatar`;
avatar.addEventListener("error", () => {
  avatar.hidden = true;
  document.querySelector("[data-connect-avatar-fallback]").hidden = false;
}, { once: true });

if (avatar.complete && avatar.naturalWidth === 0) {
  avatar.hidden = true;
  document.querySelector("[data-connect-avatar-fallback]").hidden = false;
}

for (const social of socials) grid.append(renderSocialCard(social));

const clicked = getClickedPlatformIds();
if (status) status.textContent = `${clicked.length} of ${socials.length} platforms connected`;
renderGitHubStats();

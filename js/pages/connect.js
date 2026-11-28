import { profile } from "../data/profile.js";
import { socials as PLATFORM_CONFIG } from "../data/socials.js";
import { recordPlatformClick, getClickedPlatformIds } from "../game/xp.js";

/* Optional RSS proxy configuration. Leave empty to keep manual stats only. */
const RSS_PROXY_URL = "";
const LETTERBOXD_RSS_URL = "https://letterboxd.com/meqione/rss/";
const YOUTUBE_RSS_URL = "https://www.youtube.com/feeds/videos.xml?channel_id=UCQYpumSxy5xM-cij_YLf8-Q";

const grid = document.querySelector("[data-social-grid]");
const status = document.querySelector("[data-connect-status]");
const statsRegion = document.querySelector("[data-platform-stats]");
const statsById = new Map();

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timeout);
  }
}

function buildProxyUrl(feedUrl) {
  if (!RSS_PROXY_URL) return "";
  if (RSS_PROXY_URL.includes("{URL}")) {
    return RSS_PROXY_URL.replace("{URL}", encodeURIComponent(feedUrl));
  }
  return `${RSS_PROXY_URL}${RSS_PROXY_URL.includes("?") ? "&" : "?"}url=${encodeURIComponent(feedUrl)}`;
}

function createIcon(platform) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  if (platform === "github") {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", "M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.31-3.76-1.31-.51-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.61 1.21 3.25.93.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.51 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.28-2.61 5.23-5.1 5.5.4.35.76 1.03.76 2.08v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z");
    svg.append(path);
  } else if (platform === "linkedin") {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", "M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.7H4.96V9.12h2.97v9.58ZM6.45 7.81a1.72 1.72 0 1 1 .02-3.44 1.72 1.72 0 0 1-.02 3.44Zm12.25 10.89h-2.96v-4.66c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.74H9.44V9.12h2.84v1.31h.04c.39-.75 1.36-1.55 2.8-1.55 3 0 3.58 1.97 3.58 4.53v5.29Z");
    svg.append(path);
  } else {
    const colors = {
      instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm5 5.5A4.5 4.5 0 1 0 12 16.5a4.5 4.5 0 0 0 0-9ZM17.5 5.8a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z",
      discord: "M5.2 5.1A15.7 15.7 0 0 1 9.1 4l.6 1.2a13 13 0 0 1 4.6 0L14.9 4a15.7 15.7 0 0 1 3.9 1.1c2.1 3.2 3 6.3 2.7 9.4a14 14 0 0 1-4.3 2.1l-1-1.3c1.1-.3 2-.8 2.9-1.4a12 12 0 0 1-2.7 1.3 13 13 0 0 1-8.8 0A12 12 0 0 1 4.9 14c.9.6 1.8 1.1 2.9 1.4l-1 1.3a14 14 0 0 1-4.3-2.1c-.3-3.1.6-6.2 2.7-9.5ZM8.6 12.5c.8 0 1.5-.7 1.5-1.6S9.4 9.3 8.6 9.3s-1.5.7-1.5 1.6.7 1.6 1.5 1.6Zm6.8 0c.8 0 1.5-.7 1.5-1.6s-.7-1.6-1.5-1.6-1.5.7-1.5 1.6.7 1.6 1.5 1.6Z",
      spotify: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 14.4a.7.7 0 0 1-1 .2c-2.7-1.7-6.2-2-10.3-1.1a.7.7 0 1 1-.3-1.4c4.5-.9 8.4-.5 11.4 1.3.4.2.4.7.2 1Zm1.4-3a.9.9 0 0 1-1.2.3c-3.1-1.9-7.8-2.5-11.5-1.4a.9.9 0 1 1-.5-1.7c4.2-1.2 9.4-.6 13 1.6.4.3.5.8.2 1.2Zm.1-3.1c-3.7-2.2-9.8-2.4-13.3-1.3a1 1 0 1 1-.6-2c4-1.3 10.7-1.1 14.9 1.5a1 1 0 1 1-1 1.8Z",
      letterboxd: "M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Zm3 0a6 6 0 0 1 5.8-6A9 9 0 0 0 11 18a6 6 0 0 1-5-6Zm6 0a6 6 0 0 1 5.8-6A9 9 0 0 0 17 18a6 6 0 0 1-5-6Zm6 0a6 6 0 0 1 3.8-5.6A9 9 0 0 0 21 18a6 6 0 0 1-6-6Z",
      telegram: "M21.5 3.4 18.2 20c-.2 1.2-1 1.5-2 .9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L5.1 13.7.2 12.2c-1.1-.3-1.1-1.1.2-1.6l19.7-7.6c.9-.3 1.7.2 1.4 1.4Z",
      youtube: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L16 12l-6.4 3.6Z",
    };
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", colors[platform] ?? "M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z");
    svg.append(path);
  }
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
    if (status) status.textContent = `${getClickedPlatformIds().length} of ${PLATFORM_CONFIG.length} platforms connected`;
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

function createStatsPanel(id, title) {
  const panel = document.createElement("article");
  panel.className = "platform-stats is-loading";
  panel.dataset.platformStats = id;
  panel.setAttribute("aria-label", `${title} statistics`);

  const headingRow = document.createElement("div");
  headingRow.className = "stats-heading-row";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const badge = document.createElement("span");
  badge.className = "stats-badge stats-badge-manual";
  badge.textContent = "manual";
  headingRow.append(heading, badge);

  const skeleton = document.createElement("div");
  skeleton.className = "stats-skeleton";
  skeleton.setAttribute("aria-label", `Loading ${title} stats`);
  for (let index = 0; index < 3; index += 1) {
    const line = document.createElement("span");
    skeleton.append(line);
  }

  panel.append(headingRow, skeleton);
  statsById.set(id, panel);
  statsRegion?.append(panel);
  return panel;
}

function setManualBadge(panel) {
  const badge = panel.querySelector(".stats-badge");
  if (!badge) return;
  badge.textContent = "manual";
  badge.className = "stats-badge stats-badge-manual";
}

function setLiveBadge(panel) {
  const badge = panel.querySelector(".stats-badge");
  if (!badge) return;
  badge.textContent = "live";
  badge.className = "stats-badge stats-badge-live";
}

function animateNumber(element, target, suffix = "") {
  const missing = target == null ||
    (typeof target === "string" && target.trim() === "") ||
    (typeof target === "number" && target === 0);
  if (missing) {
    element.textContent = "—";
    return;
  }
  if (!Number.isFinite(Number(target))) {
    element.textContent = String(target);
    return;
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const end = Math.max(0, Number(target));
  if (reducedMotion) {
    element.textContent = `${end.toLocaleString()}${suffix}`;
    return;
  }
  const start = performance.now();
  const duration = 650;
  function step(now) {
    const progress = Math.min(1, (now - start) / duration);
    const value = Math.round(end * (1 - Math.pow(1 - progress, 3)));
    element.textContent = `${value.toLocaleString()}${suffix}`;
    if (progress < 1) window.requestAnimationFrame(step);
  }
  window.requestAnimationFrame(step);
}

function addStat(panel, label, value, suffix = "") {
  panel.querySelector(".stats-skeleton")?.remove();
  panel.classList.remove("is-loading");

  let grid = panel.querySelector(".platform-stat-values");
  if (!grid) {
    grid = document.createElement("div");
    grid.className = "platform-stat-values";
    panel.append(grid);
  }

  const item = document.createElement("div");
  item.className = "platform-stat";
  const number = document.createElement("strong");
  animateNumber(number, value, suffix);
  const text = document.createElement("span");
  text.textContent = label;
  item.append(number, text);
  grid.append(item);
}

function addTextStat(panel, label, value) {
  panel.querySelector(".stats-skeleton")?.remove();
  panel.classList.remove("is-loading");
  let grid = panel.querySelector(".platform-stat-values");
  if (!grid) {
    grid = document.createElement("div");
    grid.className = "platform-stat-values";
    panel.append(grid);
  }
  const item = document.createElement("div");
  item.className = "platform-stat platform-stat-text";
  const title = document.createElement("strong");
  title.textContent = value == null || (typeof value === "string" && value.trim() === "") ? "—" : value;
  const text = document.createElement("span");
  text.textContent = label;
  item.append(title, text);
  grid.append(item);
}

async function loadManualStats() {
  for (const id of ["instagram", "discord", "spotify", "letterboxd", "telegram", "youtube"]) {
    createStatsPanel(id, PLATFORM_CONFIG.find((item) => item.id === id)?.platform ?? id);
  }

  let manual;
  try {
    const response = await fetchWithTimeout("data/stats.json", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Stats file unavailable");
    manual = await response.json();
  } catch {
    for (const panel of statsById.values()) {
      const fallback = document.createElement("p");
      fallback.className = "stats-fallback";
      fallback.textContent = "Stats could not be loaded. Please check back later.";
      panel.append(fallback);
    }
  } finally {
    for (const panel of statsById.values()) {
      panel.querySelector(".stats-skeleton")?.remove();
      panel.classList.remove("is-loading");
    }
  }

  if (!manual) return;

  const instagram = manual.instagram ?? {};
  const instagramPanel = statsById.get("instagram");
  setManualBadge(instagramPanel);
  addStat(instagramPanel, "posts", instagram.posts);
  addStat(instagramPanel, "followers", instagram.followers);
  addStat(instagramPanel, "following", instagram.following);

  const discord = manual.discord ?? {};
  const discordPanel = statsById.get("discord");
  setManualBadge(discordPanel);
  addTextStat(discordPanel, "custom status", discord.status);
  addStat(discordPanel, "member since", discord.memberSince);
  if (discord.serversRun != null) addStat(discordPanel, "servers run", discord.serversRun);

  const spotify = manual.spotify ?? {};
  const spotifyPanel = statsById.get("spotify");
  setManualBadge(spotifyPanel);
  addStat(spotifyPanel, "public playlists", spotify.publicPlaylists);
  addStat(spotifyPanel, "followers", spotify.followers);
  addTextStat(spotifyPanel, "currently on repeat", spotify.onRepeat?.track ? `${spotify.onRepeat.track} — ${spotify.onRepeat.artist ?? ""}`.trim() : "—");
  addTextStat(spotifyPanel, "top genre", spotify.topGenre);

  const letterboxd = manual.letterboxd ?? {};
  const letterboxdPanel = statsById.get("letterboxd");
  setManualBadge(letterboxdPanel);
  addStat(letterboxdPanel, "films this year", letterboxd.filmsWatchedThisYear);
  addStat(letterboxdPanel, "total films", letterboxd.totalFilms);
  addTextStat(letterboxdPanel, "average rating", letterboxd.averageRating == null || letterboxd.averageRating === 0 ? "—" : `${letterboxd.averageRating} / 5`);
  renderWatchedFilms(letterboxdPanel, letterboxd.lastWatched ?? []);
  fetchLetterboxdRss(letterboxdPanel);

  const telegram = manual.telegram ?? {};
  const telegramPanel = statsById.get("telegram");
  setManualBadge(telegramPanel);
  if (telegram.isChannel && telegram.subscribers != null && telegram.subscribers !== 0) {
    addStat(telegramPanel, "subscribers", telegram.subscribers);
  } else {
    telegramPanel.querySelector(".stats-skeleton")?.remove();
    telegramPanel.classList.remove("is-loading");
    addTextStat(telegramPanel, "Telegram", "Message me on Telegram · @meqione");
  }

  const youtube = manual.youtube ?? {};
  const youtubePanel = statsById.get("youtube");
  setManualBadge(youtubePanel);
  addStat(youtubePanel, "subscribers", youtube.subscribers);
  addStat(youtubePanel, "total videos", youtube.totalVideos);
  addStat(youtubePanel, "total views", youtube.totalViews);
  if (youtube.latestVideo?.title) {
    addTextStat(youtubePanel, "latest video", youtube.latestVideo.title);
  }
  fetchYouTubeRss(youtubePanel);
}

function renderWatchedFilms(panel, films) {
  if (!Array.isArray(films) || films.length === 0) return;
  const list = document.createElement("ul");
  list.className = "watched-film-list";
  list.setAttribute("aria-label", "Last 4 watched films");
  for (const film of films.slice(0, 4)) {
    const item = document.createElement("li");
    item.textContent = `${film.title ?? "Untitled"} — ${film.rating == null ? "Not rated" : `${film.rating}/5`}`;
    list.append(item);
  }
  panel.append(list);
}

async function fetchLetterboxdRss(panel) {
  const proxyUrl = buildProxyUrl(LETTERBOXD_RSS_URL);
  if (!proxyUrl) return;
  try {
    const response = await fetchWithTimeout(proxyUrl);
    if (!response.ok) throw new Error("Letterboxd RSS unavailable");
    const xml = await response.text();
    const documentXml = new DOMParser().parseFromString(xml, "application/xml");
    const items = [...documentXml.querySelectorAll("item")].slice(0, 4);
    if (items.length === 0) throw new Error("No Letterboxd entries");
    const films = items.map((item) => {
      const title = item.querySelector("title")?.textContent?.trim() ?? "Untitled";
      const ratingMatch = title.match(/([0-5](?:\.5)?)(?:\s*stars?)?/i);
      return { title, rating: ratingMatch ? Number(ratingMatch[1]) : null };
    });
    panel.querySelector(".watched-film-list")?.remove();
    renderWatchedFilms(panel, films);
    setLiveBadge(panel);
  } catch {
    setManualBadge(panel);
  }
}

async function fetchYouTubeRss(panel) {
  const proxyUrl = buildProxyUrl(YOUTUBE_RSS_URL);
  if (!proxyUrl) return;
  try {
    const response = await fetchWithTimeout(proxyUrl);
    if (!response.ok) throw new Error("YouTube RSS unavailable");
    const xml = await response.text();
    const documentXml = new DOMParser().parseFromString(xml, "application/xml");
    const entries = [...documentXml.querySelectorAll("entry")].slice(0, 3);
    if (entries.length === 0) throw new Error("No YouTube entries");

    const group = document.createElement("div");
    group.className = "youtube-rss-list";
    for (const entry of entries) {
      const title = entry.querySelector("title")?.textContent?.trim() ?? "Untitled video";
      const videoId = entry.querySelector("videoId")?.textContent?.trim();
      const link = entry.querySelector("link")?.getAttribute("href")
        || (videoId ? `https://www.youtube.com/watch?v=${videoId}` : "");
      const thumbnail = videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "";

      const item = document.createElement("article");
      item.className = "youtube-rss-item";
      if (thumbnail) {
        const image = document.createElement("img");
        image.src = thumbnail;
        image.alt = `Thumbnail for ${title}`;
        image.loading = "lazy";
        image.width = 480;
        image.height = 360;
        item.append(image);
      }
      if (link) {
        const anchor = document.createElement("a");
        anchor.href = link;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = title;
        item.append(anchor);
      } else {
        const text = document.createElement("p");
        text.textContent = title;
        item.append(text);
      }
      group.append(item);
    }
    panel.querySelector(".youtube-rss-list")?.remove();
    panel.append(group);
    setLiveBadge(panel);
  } catch {
    setManualBadge(panel);
  }
}

async function renderGitHubStats() {
  const card = document.querySelector("[data-github-stats]");
  if (!card) return;
  card.className = "platform-stats github-stats is-loading";
  card.setAttribute("aria-label", "GitHub live statistics");
  card.replaceChildren();

  const heading = document.createElement("div");
  heading.className = "stats-heading-row";
  const title = document.createElement("h3");
  title.textContent = "GitHub";
  const badge = document.createElement("span");
  badge.className = "stats-badge stats-badge-live";
  badge.textContent = "live";
  heading.append(title, badge);

  const skeleton = document.createElement("div");
  skeleton.className = "stats-skeleton";
  for (let index = 0; index < 2; index += 1) skeleton.append(document.createElement("span"));
  card.append(heading, skeleton);

  try {
    const response = await fetchWithTimeout("https://api.github.com/users/meqione", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) throw new Error("GitHub API unavailable");
    const data = await response.json();
    card.replaceChildren(heading);
    card.classList.remove("is-loading");
    addStat(card, "public repos", data.public_repos);
    addStat(card, "followers", data.followers);
  } catch {
    card.replaceChildren(heading);
    const fallback = document.createElement("p");
    fallback.className = "stats-fallback";
    fallback.textContent = "GitHub stats are unavailable right now. You can still visit my profile.";
    card.append(fallback);
  } finally {
    card.querySelector(".stats-skeleton")?.remove();
    card.classList.remove("is-loading");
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

for (const social of PLATFORM_CONFIG) grid.append(renderSocialCard(social));

const clicked = getClickedPlatformIds();
if (status) status.textContent = `${clicked.length} of ${PLATFORM_CONFIG.length} platforms connected`;

renderGitHubStats();
loadManualStats();

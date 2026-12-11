import { projects } from "../data/projects.js";
import { recordOpenedProject } from "../game/xp.js";

const projectGrid = document.querySelector("[data-project-grid]");
const filterContainer = document.querySelector("[data-project-filters]");
const filterStatus = document.querySelector("[data-filter-status]");
const projectDialog = document.querySelector("[data-project-dialog]");
const projectCards = new Map();
let activeFilter = "all";
let returnFocusTarget = null;

function isMissingValue(value) {
  return value == null || typeof value !== "string" || value.trim() === "" || /^(undefined|null)$/i.test(value.trim());
}

function createImagePlaceholder(label, className) {
  const placeholder = document.createElement("div");
  placeholder.className = className;
  placeholder.setAttribute("role", "img");
  placeholder.setAttribute("aria-label", label);
  placeholder.textContent = label;
  return placeholder;
}

function addCover(project, className = "project-cover") {
  const cover = document.createElement("figure");
  cover.className = className;
  const placeholderLabel = `${project.title} cover unavailable`;

  if (isMissingValue(project.cover) || project.cover.startsWith("/") || /^[a-z][a-z\d+.-]*:/i.test(project.cover)) {
    cover.append(
      createImagePlaceholder(placeholderLabel, "image-placeholder"),
    );
    return cover;
  }

  const image = document.createElement("img");
  image.src = project.cover;
  image.alt = `${project.title} cover`;
  image.loading = "lazy";
  image.addEventListener(
    "error",
    () => {
      cover.replaceChildren(
        createImagePlaceholder(placeholderLabel, "image-placeholder"),
      );
    },
    { once: true },
  );
  cover.append(image);
  return cover;
}

function createYouTubeLink(project, className, label) {
  if (isMissingValue(project.youtube)) return null;

  const link = document.createElement("a");
  link.className = className;
  link.href = project.youtube;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label;
  return link;
}

function createToolList(tools, className, chipClass = "chip") {
  if (!Array.isArray(tools) || tools.length === 0) return null;

  const list = document.createElement("ul");
  list.className = className;
  for (const tool of tools) {
    const item = document.createElement("li");
    item.className = chipClass;
    item.textContent = tool;
    list.append(item);
  }
  return list;
}

function createToolGroups(project, className = "project-tool-groups") {
  const groups = document.createElement("div");
  groups.className = className;

  const tools = createToolList(project.tools, "project-tools");
  if (tools) groups.append(tools);

  const videoTools = createToolList(
    project.videoTools,
    "project-tools project-video-tags",
    "chip video-tool-chip",
  );
  if (videoTools) {
    const videoGroup = document.createElement("div");
    videoGroup.className = "project-video-tools";
    const label = document.createElement("span");
    label.className = "project-video-label";
    label.textContent = "Video:";
    videoGroup.append(label, videoTools);
    groups.append(videoGroup);
  }

  return groups.childElementCount > 0 ? groups : null;
}

function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";
  card.id = project.id;
  card.dataset.projectId = project.id;
  card.append(addCover(project));

  const body = document.createElement("div");
  body.className = "project-card-body";

  const title = document.createElement("h2");
  title.textContent = project.title;

  const description = document.createElement("p");
  description.className = "project-card-description";
  description.textContent = project.description;

  const detailsButton = document.createElement("button");
  detailsButton.className = "button details-button";
  detailsButton.type = "button";
  detailsButton.textContent = "Details";
  detailsButton.addEventListener("click", () => openProject(project, detailsButton));

  const actions = document.createElement("div");
  actions.className = "project-card-actions";
  actions.append(detailsButton);
  const youtubeLink = createYouTubeLink(
    project,
    "button button-secondary youtube-card-button",
    "YouTube ↗",
  );
  if (youtubeLink) actions.append(youtubeLink);

  body.append(title, description);
  const toolGroups = createToolGroups(project);
  if (toolGroups) body.append(toolGroups);
  body.append(actions);
  card.append(body);
  projectCards.set(project.id, { card, project });
  return card;
}

function setProjectFilter(tag) {
  activeFilter = tag;

  for (const button of filterContainer.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === tag));
  }

  let visibleCount = 0;
  for (const { card, project } of projectCards.values()) {
    const matches =
      tag === "all" ||
      [...(project.tools ?? []), ...(project.videoTools ?? [])].includes(tag);
    card.hidden = !matches;
    if (matches) visibleCount += 1;
  }

  filterStatus.textContent = `${visibleCount} projects shown`;
}

function addFilterButton(label, tag) {
  const button = document.createElement("button");
  button.className = "filter-chip";
  button.type = "button";
  button.textContent = label;
  button.dataset.filter = tag;
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => setProjectFilter(tag));
  filterContainer.append(button);
}

function renderFilters() {
  addFilterButton("All", "all");
  const tools = [
    ...new Set(
      projects.flatMap((project) => [
        ...(project.tools ?? []),
        ...(project.videoTools ?? []),
      ]),
    ),
  ];
  for (const tool of tools) {
    addFilterButton(tool, tool);
  }
  setProjectFilter(activeFilter);
}

function setDetailText(selector, value) {
  const element = document.querySelector(selector);
  element.textContent = isMissingValue(value) ? "" : value.trim();
}

function setDetailSection(selector, value, keepVisible = false) {
  const paragraph = document.querySelector(selector);
  const text = typeof value === "string" ? value.trim() : "";
  const isMissing = isMissingValue(text) || /^(undefined|null)$/i.test(text);
  paragraph.textContent = isMissing && keepVisible ? "Coming soon." : text;
  paragraph.closest("section").hidden = isMissing && !keepVisible;
}

function renderDetailCover(project) {
  const container = document.querySelector("[data-dialog-cover]");
  container.replaceChildren(addCover(project, "project-cover dialog-project-cover"));
}

function renderDetailTools(project) {
  const container = document.querySelector("[data-detail-tools]");
  container.replaceChildren();
  const toolGroups = createToolGroups(project, "project-tool-groups dialog-tool-groups");
  if (toolGroups) container.append(toolGroups);
}

function openProject(project, trigger) {
  returnFocusTarget = trigger;
  setDetailText("[data-dialog-title]", project.title);
  setDetailSection("[data-detail-description]", project.description);
  setDetailSection("[data-detail-role]", project.role);
  setDetailSection("[data-detail-learned]", project.learned);
  setDetailSection("[data-detail-challenges]", project.challenges, true);
  setDetailSection("[data-detail-result]", project.result, true);
  renderDetailCover(project);
  renderDetailTools(project);
  const actions = document.querySelector("[data-dialog-actions]");
  actions.replaceChildren();
  const youtubeLink = createYouTubeLink(
    project,
    "button",
    "Watch on YouTube ↗",
  );
  if (youtubeLink) actions.append(youtubeLink);
  projectDialog.showModal();
  document.querySelector("[data-dialog-close]").focus();

  window.dispatchEvent(
    new CustomEvent("project:opened", {
      detail: { projectId: project.id },
    }),
  );
  recordOpenedProject(project.id);
}

function getFocusableElements(dialog) {
  return [...dialog.querySelectorAll("a[href], button:not([disabled])")].filter(
    (element) => element.getClientRects().length > 0,
  );
}

function trapTabKey(dialog, event) {
  if (event.key !== "Tab") return;

  const focusableElements = getFocusableElements(dialog);
  if (focusableElements.length === 0) {
    event.preventDefault();
    return;
  }

  const first = focusableElements[0];
  const last = focusableElements[focusableElements.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

projectGrid.append(...projects.map(createProjectCard));
renderFilters();

projectDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    projectDialog.close();
    return;
  }

  trapTabKey(projectDialog, event);
});

projectDialog.addEventListener("click", (event) => {
  if (event.target === projectDialog) projectDialog.close();
});

projectDialog.addEventListener("close", () => {
  if (returnFocusTarget?.isConnected) returnFocusTarget.focus();
});

document.querySelector("[data-dialog-close]").addEventListener("click", () => {
  projectDialog.close();
});

import { projects } from "../data/projects.js";
import { recordOpenedProject } from "../game/xp.js";

const projectGrid = document.querySelector("[data-project-grid]");
const filterContainer = document.querySelector("[data-project-filters]");
const filterStatus = document.querySelector("[data-filter-status]");
const projectDialog = document.querySelector("[data-project-dialog]");
const lightboxDialog = document.querySelector("[data-lightbox-dialog]");
const projectCards = new Map();
let activeFilter = "all";
let activeProject = null;
let returnFocusTarget = null;
let galleryReturnFocusTarget = null;
let switchingToLightbox = false;

function isMissingValue(value) {
  return typeof value !== "string" || value.trim() === "";
}

function hasImageSource(image) {
  return (
    Boolean(image?.src) &&
    !isMissingValue(image.src) &&
    !image.src.startsWith("/") &&
    !/^[a-z][a-z\d+.-]*:/i.test(image.src)
  );
}

function createImagePlaceholder(label, className) {
  const placeholder = document.createElement("div");
  placeholder.className = className;
  placeholder.setAttribute("role", "img");
  placeholder.setAttribute("aria-label", label);
  placeholder.textContent = label;
  return placeholder;
}

function addCover(project) {
  const cover = document.createElement("figure");
  cover.className = "project-cover";
  const imageData = project.images?.[0];

  if (!hasImageSource(imageData)) {
    cover.append(
      createImagePlaceholder(
        imageData?.alt ?? "Project image not provided",
        "image-placeholder",
      ),
    );
    return cover;
  }

  const image = document.createElement("img");
  image.src = imageData.src;
  image.alt = imageData.alt;
  image.loading = "lazy";
  image.addEventListener(
    "error",
    () => {
      cover.replaceChildren(
        createImagePlaceholder(imageData.alt, "image-placeholder"),
      );
    },
    { once: true },
  );
  cover.append(image);
  return cover;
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

  const tools = document.createElement("ul");
  tools.className = "project-tools";
  for (const tool of project.tools) {
    const item = document.createElement("li");
    item.className = "chip";
    item.textContent = tool;
    tools.append(item);
  }

  const detailsButton = document.createElement("button");
  detailsButton.className = "button details-button";
  detailsButton.type = "button";
  detailsButton.textContent = "Details";
  detailsButton.addEventListener("click", () => openProject(project, detailsButton));

  body.append(title, description, tools, detailsButton);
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
    const matches = tag === "all" || project.tools.includes(tag);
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
  const tools = [...new Set(projects.flatMap((project) => project.tools))];
  for (const tool of tools) {
    addFilterButton(tool, tool);
  }
  setProjectFilter(activeFilter);
}

function setDetailText(selector, value) {
  document.querySelector(selector).textContent = value;
}

function addGalleryPlaceholder(imageData) {
  const label = imageData?.alt ?? "Project image not provided";
  return createImagePlaceholder(label, "gallery-placeholder");
}

function openLightbox(imageData, trigger) {
  galleryReturnFocusTarget = trigger;
  const lightboxImage = document.querySelector("[data-lightbox-image]");
  lightboxImage.src = imageData.src;
  lightboxImage.alt = imageData.alt;
  document.querySelector("[data-lightbox-caption]").textContent = imageData.alt;

  switchingToLightbox = true;
  projectDialog.close();
  lightboxDialog.showModal();
  document.querySelector("[data-lightbox-close]").focus();
}

function renderGallery(project) {
  const gallery = document.querySelector("[data-project-gallery]");
  gallery.replaceChildren();

  for (const imageData of project.images ?? []) {
    if (!hasImageSource(imageData)) {
      gallery.append(addGalleryPlaceholder(imageData));
      continue;
    }

    const button = document.createElement("button");
    button.className = "gallery-item";
    button.type = "button";
    button.setAttribute("aria-label", `Open image: ${imageData.alt}`);

    const image = document.createElement("img");
    image.src = imageData.src;
    image.alt = imageData.alt;
    image.loading = "lazy";
    image.addEventListener(
      "error",
      () => button.replaceWith(addGalleryPlaceholder(imageData)),
      { once: true },
    );
    button.append(image);
    button.addEventListener("click", () => openLightbox(imageData, button));
    gallery.append(button);
  }
}

function renderLinks(project) {
  const linksList = document.querySelector("[data-project-links]");
  linksList.replaceChildren();

  for (const [label, url] of Object.entries(project.links ?? {})) {
    const item = document.createElement("li");
    const displayLabel = label === "repository" ? "Repository" : "Demo";

    if (url && !isMissingValue(url)) {
      const link = document.createElement("a");
      link.href = url;
      link.textContent = displayLabel;
      item.append(link);
    } else {
      item.textContent = `${displayLabel}: ${url}`;
    }

    linksList.append(item);
  }
}

function openProject(project, trigger) {
  activeProject = project;
  returnFocusTarget = trigger;
  setDetailText("[data-dialog-title]", project.title);
  setDetailText("[data-detail-description]", project.description);
  setDetailText("[data-detail-role]", project.role);
  setDetailText("[data-detail-learned]", project.learned);
  setDetailText("[data-detail-challenges]", project.challenges);
  setDetailText("[data-detail-result]", project.result);
  renderGallery(project);
  renderLinks(project);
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

lightboxDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    lightboxDialog.close();
    return;
  }

  trapTabKey(lightboxDialog, event);
});

projectDialog.addEventListener("click", (event) => {
  if (event.target === projectDialog) projectDialog.close();
});

projectDialog.addEventListener("close", () => {
  if (switchingToLightbox) {
    switchingToLightbox = false;
    return;
  }

  activeProject = null;
  if (returnFocusTarget?.isConnected) returnFocusTarget.focus();
});

lightboxDialog.addEventListener("close", () => {
  if (!activeProject) return;

  projectDialog.showModal();
  if (galleryReturnFocusTarget?.isConnected) galleryReturnFocusTarget.focus();
});

document.querySelector("[data-dialog-close]").addEventListener("click", () => {
  projectDialog.close();
});

document.querySelector("[data-lightbox-close]").addEventListener("click", () => {
  lightboxDialog.close();
});
import { skills } from "../data/skills.js";
import { projects } from "../data/projects.js";
import { addXP, getUnlockedSkillIds, unlockSkill } from "./xp.js";
import { showToast } from "./toast.js";

const graph = document.querySelector("[data-skill-graph]");
const layout = document.querySelector("[data-skill-tree-layout]");
const panel = document.querySelector("[data-skill-panel]");
const nodeById = new Map(skills.tree.map((node) => [node.id, node]));
const projectById = new Map(projects.map((project) => [project.id, project]));
const roots = skills.tree.filter((node) => node.requires.length === 0);
const unlockedIds = new Set([
  ...roots.map((node) => node.id),
  ...getUnlockedSkillIds(),
]);
const nodeButtons = new Map();
const branches = [];
let lastFocusedNode = null;

function createLockIcon() {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 20 20");
  icon.setAttribute("aria-hidden", "true");
  icon.classList.add("skill-lock-icon");

  const body = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  body.setAttribute("x", "3.5");
  body.setAttribute("y", "8");
  body.setAttribute("width", "13");
  body.setAttribute("height", "9");
  body.setAttribute("rx", "1.5");

  const shackle = document.createElementNS("http://www.w3.org/2000/svg", "path");
  shackle.setAttribute("d", "M6 8V5.8a4 4 0 0 1 8 0V8");
  icon.append(body, shackle);
  return icon;
}

function createNodeButton(node) {
  const button = document.createElement("button");
  button.className = "skill-node";
  button.type = "button";
  button.dataset.skillId = node.id;
  button.addEventListener("click", () => activateNode(node, button));
  nodeButtons.set(node.id, button);
  updateNodeButton(node, button);
  return button;
}

function createBranch(root) {
  const branch = document.createElement("section");
  branch.className = "skill-branch";
  branch.setAttribute("aria-label", `${root.category} skill branch`);

  const lines = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  lines.classList.add("skill-branch-lines");
  lines.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "skill-branch-content";
  const category = document.createElement("p");
  category.className = "skill-branch-category";
  category.textContent = root.category;

  const branchNodes = skills.tree
    .filter((node) => node.category === root.category)
    .sort((left, right) => left.level - right.level);
  const levels = [...new Set(branchNodes.map((node) => node.level))];

  content.append(category);
  for (const level of levels) {
    const row = document.createElement("div");
    row.className = "skill-node-row";
    row.dataset.level = String(level);
    for (const node of branchNodes.filter((item) => item.level === level)) {
      row.append(createNodeButton(node));
    }
    content.append(row);
  }

  branch.append(lines, content);
  branches.push(branch);
  return branch;
}

function updateNodeButton(node, button) {
  const isUnlocked = unlockedIds.has(node.id);
  const parentsUnlocked = node.requires.every((parentId) => unlockedIds.has(parentId));
  const requirements = node.requires.map((parentId) => {
    const parentLabel = nodeById.get(parentId)?.label ?? parentId;
    return `${parentLabel}${unlockedIds.has(parentId) ? " ✓" : ""}`;
  });
  const requirement = requirements.length > 0
    ? `Requires: ${requirements.join(", ")}`
    : "Root skill.";

  button.classList.toggle("is-unlocked", isUnlocked);
  button.classList.toggle("is-locked", !isUnlocked);
  button.setAttribute(
    "aria-label",
    `${node.label}, level ${node.level} of 5. ${isUnlocked ? "Unlocked." : requirement}`,
  );
  button.replaceChildren();

  const top = document.createElement("span");
  top.className = "skill-node-topline";
  if (!isUnlocked) top.append(createLockIcon());

  const level = document.createElement("span");
  level.className = "skill-node-level";
  level.textContent = `Tier ${node.level}`;
  top.append(level);

  const label = document.createElement("span");
  label.className = "skill-node-label";
  label.textContent = node.label;
  button.append(top, label);

  if (!isUnlocked) {
    const hint = document.createElement("span");
    hint.className = "skill-node-hint";
    hint.textContent = requirement;
    button.append(hint);
  }
}

function updateNodeButtons() {
  for (const node of skills.tree) {
    const button = nodeButtons.get(node.id);
    if (button) updateNodeButton(node, button);
  }
}

function drawConnections() {
  for (const branch of branches) {
    const bounds = branch.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) continue;

    const svg = branch.querySelector(".skill-branch-lines");
    svg.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
    svg.replaceChildren();

    for (const node of skills.tree) {
      const childButton = nodeButtons.get(node.id);
      if (!childButton || !branch.contains(childButton)) continue;

      for (const parentId of node.requires) {
        const parentButton = nodeButtons.get(parentId);
        if (!parentButton || !branch.contains(parentButton)) continue;

        const parentBounds = parentButton.getBoundingClientRect();
        const childBounds = childButton.getBoundingClientRect();
        const x1 = parentBounds.left + parentBounds.width / 2 - bounds.left;
        const y1 = parentBounds.bottom - bounds.top;
        const x2 = childBounds.left + childBounds.width / 2 - bounds.left;
        const y2 = childBounds.top - bounds.top;
        const middleY = y1 + (y2 - y1) / 2;
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", `M ${x1} ${y1} C ${x1} ${middleY}, ${x2} ${middleY}, ${x2} ${y2}`);
        path.classList.add("skill-connection");
        if (unlockedIds.has(parentId) && unlockedIds.has(node.id)) {
          path.classList.add("is-lit");
        }
        svg.append(path);
      }
    }
  }
}

function scheduleConnectionDraw() {
  window.requestAnimationFrame(drawConnections);
}

function renderEvidence(node) {
  const evidenceList = document.querySelector("[data-skill-panel-evidence]");
  evidenceList.replaceChildren();

  if (node.evidence.length === 0) {
    const item = document.createElement("li");
    item.textContent = "Project evidence not provided";
    evidenceList.append(item);
    return;
  }

  for (const evidence of node.evidence) {
    const item = document.createElement("li");
    if (!evidence.projectId) {
      item.textContent = evidence.detail ?? "Project evidence not provided";
      evidenceList.append(item);
      continue;
    }

    const project = projectById.get(evidence.projectId);
    const detail = document.createElement("p");
    detail.textContent = evidence.detail;
    item.append(detail);

    if (project) {
      const link = document.createElement("a");
      link.href = `projects.html#${project.id}`;
      link.textContent = project.title;
      item.append(link);
    } else {
      const missing = document.createElement("p");
      missing.textContent = "Matching project not provided";
      item.append(missing);
    }
    evidenceList.append(item);
  }
}

function openSkillPanel(node, button) {
  lastFocusedNode = button;
  document.querySelector("[data-skill-panel-title]").textContent = node.label;
  const description = document.querySelector("[data-skill-panel-description]");
  description.textContent = node.description ?? "";
  description.hidden = !node.description;
  document.querySelector("[data-skill-panel-level]").textContent =
    `Level ${node.level} of 5 · ${node.category}`;
  renderEvidence(node);
  panel.hidden = false;
  layout.classList.add("has-skill-panel");
  document.querySelector("[data-skill-panel-close]").focus();
  scheduleConnectionDraw();
}

function closeSkillPanel() {
  panel.hidden = true;
  layout.classList.remove("has-skill-panel");
  if (lastFocusedNode?.isConnected) lastFocusedNode.focus();
  scheduleConnectionDraw();
}

function activateNode(node, button) {
  if (unlockedIds.has(node.id)) {
    openSkillPanel(node, button);
    return;
  }

  const parentsUnlocked = node.requires.every((parentId) => unlockedIds.has(parentId));
  if (!parentsUnlocked) {
    const requiredLabels = node.requires
      .filter((parentId) => !unlockedIds.has(parentId))
      .map((parentId) => nodeById.get(parentId)?.label ?? parentId);
    showToast(`Requires: ${requiredLabels.join(", ")}.`, "notice");
    return;
  }

  if (!unlockSkill(node.id)) return;
  addXP(15, `Unlocked ${node.label}`);
  showToast(`Skill unlocked: ${node.label}`, "achievement");
  openSkillPanel(node, button);
}

export function initSkillTree() {
  if (!graph) return;

  graph.replaceChildren(...roots.map(createBranch));
  updateNodeButtons();
  scheduleConnectionDraw();

  document.querySelector("[data-skill-panel-close]").addEventListener("click", closeSkillPanel);
  window.addEventListener("skill:unlocked", (event) => {
    unlockedIds.add(event.detail.skillId);
    updateNodeButtons();
    const unlockedButton = nodeButtons.get(event.detail.skillId);
    unlockedButton?.classList.add("is-newly-unlocked");
    window.setTimeout(() => {
      unlockedButton?.classList.remove("is-newly-unlocked");
    }, 950);
    scheduleConnectionDraw();
  });

  window.addEventListener("game:unlocked", () => {
    for (const node of skills.tree) {
      if (!unlockedIds.has(node.id)) unlockSkill(node.id);
    }
  });

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(scheduleConnectionDraw);
    resizeObserver.observe(graph);
  }
  window.addEventListener("resize", scheduleConnectionDraw, { passive: true });
}
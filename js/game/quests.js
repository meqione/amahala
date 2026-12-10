import { getQuestLootText, quests } from "../data/quests.js";
import { addXP, claimQuest, getClaimedQuestIds } from "./xp.js";

const section = document.querySelector("[data-quest-log]");
let activeFilter = "all";

export function initQuestLog() {
  if (!section) return;

  section.replaceChildren();

  const toolbar = document.createElement("div");
  toolbar.className = "quest-filters";
  toolbar.setAttribute("role", "group");
  toolbar.setAttribute("aria-label", "Filter quests by type");

  const timeline = document.createElement("ol");
  timeline.className = "quest-timeline";

  const claimed = new Set(getClaimedQuestIds());
  const types = ["all", ...new Set(quests.map((quest) => quest.type))];

  for (const type of types) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-chip quest-filter";
    button.dataset.questFilter = type;
    button.textContent = type === "all" ? "All" : type[0].toUpperCase() + type.slice(1);
    button.setAttribute("aria-pressed", String(type === activeFilter));
    button.addEventListener("click", () => {
      activeFilter = type;
      toolbar.querySelectorAll("button").forEach((item) => {
        item.setAttribute("aria-pressed", String(item.dataset.questFilter === type));
      });
      timeline.querySelectorAll("[data-quest-type]").forEach((card) => {
        card.hidden = type !== "all" && card.dataset.questType !== type;
      });
    });
    toolbar.append(button);
  }

  for (const quest of quests) {
    const item = document.createElement("li");
    item.className = "quest-item";
    item.dataset.questType = quest.type;

    const card = document.createElement("details");
    card.className = "quest-card";
    card.dataset.questId = quest.id;

    const summary = document.createElement("summary");
    summary.className = "quest-summary";

    const top = document.createElement("div");
    top.className = "quest-summary-top";

    const badges = document.createElement("div");
    badges.className = "quest-badges";
    const typeBadge = document.createElement("span");
    typeBadge.className = `quest-type quest-type-${quest.type}`;
    typeBadge.textContent = quest.type;
    const statusBadge = document.createElement("span");
    statusBadge.className = `quest-status quest-status-${quest.status}`;
    statusBadge.textContent = quest.status;
    badges.append(typeBadge, statusBadge);

    const reward = document.createElement("span");
    reward.className = "quest-reward";
    reward.textContent = `+${quest.xpReward} XP`;
    top.append(badges, reward);

    const title = document.createElement("h3");
    title.textContent = quest.title;
    const period = document.createElement("p");
    period.className = "quest-period";
    period.textContent = quest.period;
    summary.append(top, title, period);

    const body = document.createElement("div");
    body.className = "quest-body";
    const description = document.createElement("p");
    description.textContent = quest.description;
    body.append(description);

    const lootText = getQuestLootText(quest);
    if (lootText) {
      const lootLabel = document.createElement("h4");
      lootLabel.textContent = "Loot: what I learned";
      const loot = document.createElement("p");
      loot.textContent = lootText;
      body.append(lootLabel, loot);
    }

    const claimedStamp = document.createElement("span");
    claimedStamp.className = "quest-claimed";
    claimedStamp.textContent = "CLAIMED";
    claimedStamp.hidden = !claimed.has(quest.id);
    body.append(claimedStamp);

    card.append(summary, body);
    card.addEventListener("toggle", () => {
      if (!card.open) return;
      if (!claimQuest(quest.id)) return;
      claimedStamp.hidden = false;
      addXP(quest.xpReward, `Opened ${quest.title}`);
    });

    item.append(card);
    timeline.append(item);
  }

  section.append(toolbar, timeline);
}

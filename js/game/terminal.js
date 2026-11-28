import { profile } from "../data/profile.js";
import { projects } from "../data/projects.js";
import { quests } from "../data/quests.js";
import { skills } from "../data/skills.js";
import { recordEasterEgg, unlockAchievement } from "./xp.js";
import { launchConfetti } from "./confetti.js";

const konamiSequence = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let konamiProgress = 0;
let sudoBuffer = "";

function getFocusable(dialog) {
  return [...dialog.querySelectorAll("button:not([disabled]), input:not([disabled]), a[href]")]
    .filter((element) => element.getClientRects().length > 0);
}

export function initTerminal() {
  const dialog = document.createElement("dialog");
  dialog.className = "terminal-dialog";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "terminal-title");

  const shell = document.createElement("div");
  shell.className = "terminal-shell";
  const header = document.createElement("header");
  header.className = "terminal-header";
  const title = document.createElement("h2");
  title.id = "terminal-title";
  title.textContent = "maharram@portfolio:~";
  const close = document.createElement("button");
  close.type = "button";
  close.className = "terminal-close";
  close.setAttribute("aria-label", "Close terminal");
  close.textContent = "×";
  header.append(title, close);

  const output = document.createElement("div");
  output.className = "terminal-output";
  output.setAttribute("aria-live", "polite");
  output.setAttribute("aria-label", "Terminal output");

  const form = document.createElement("form");
  form.className = "terminal-form";
  const prompt = document.createElement("label");
  prompt.className = "terminal-prompt";
  prompt.htmlFor = "terminal-command";
  prompt.textContent = "$";
  const input = document.createElement("input");
  input.id = "terminal-command";
  input.name = "command";
  input.autocomplete = "off";
  input.autocapitalize = "off";
  input.spellcheck = false;
  prompt.append(input);
  form.append(prompt);

  shell.append(header, output, form);
  dialog.append(shell);
  document.body.append(dialog);

  function print(text, kind = "") {
    const line = document.createElement("p");
    line.className = kind ? `terminal-line terminal-${kind}` : "terminal-line";
    if (typeof text === "string") line.textContent = text;
    else line.append(text);
    output.append(line);
    output.scrollTop = output.scrollHeight;
  }

  function openTerminal() {
    if (dialog.open) return;
    dialog.showModal();
    input.focus();
  }

  function closeTerminal() {
    if (dialog.open) dialog.close();
  }

  close.addEventListener("click", closeTerminal);
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeTerminal();
      return;
    }
    if (event.key !== "Tab") return;
    const elements = getFocusable(dialog);
    if (!elements.length) return;
    const first = elements[0];
    const last = elements.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function applyTheme(theme) {
    const colors = {
      cyan: ["#00e5ff", "#39ff14"],
      violet: ["#a855f7", "#00e5ff"],
      green: ["#39ff14", "#00e5ff"],
    };
    const selected = colors[theme];
    if (!selected) return false;
    document.documentElement.style.setProperty("--terminal-cyan", selected[0]);
    document.documentElement.style.setProperty("--terminal-accent", selected[1]);
    document.documentElement.style.setProperty("--color-cyan", selected[0]);
    print(`Theme set to ${theme}.`);
    return true;
  }

  function createLinkList(items) {
    const list = document.createElement("ul");
    list.className = "terminal-links";
    for (const item of items) {
      const li = document.createElement("li");
      if (typeof item === "string") li.textContent = item;
      else {
        const link = document.createElement("a");
        link.href = item.href;
        link.textContent = item.label;
        li.append(link);
      }
      list.append(li);
    }
    return list;
  }

  function runCommand(rawCommand) {
    const command = rawCommand.trim();
    if (!command) return;
    print(`$ ${command}`, "command");

    if (command === "help") {
      print("Commands: help, whoami, skills, projects, quests, theme [cyan|violet|green], clear, sudo hire me");
    } else if (command === "whoami") {
      print(`${profile.name} — ${profile.classTitle}`);
    } else if (command === "skills") {
      print(createLinkList(skills.areas));
    } else if (command === "projects") {
      print(createLinkList(projects.map((project) => project.title)));
    } else if (command === "quests") {
      print(createLinkList(quests.map((quest) => `${quest.title} — ${quest.status}`)));
    } else if (command.startsWith("theme ")) {
      const theme = command.slice(6).trim();
      if (!applyTheme(theme)) print("Usage: theme [cyan|violet|green]", "error");
    } else if (command === "clear") {
      output.replaceChildren();
    } else if (command === "sudo hire me") {
      print("Hire signal accepted.");
      print(createLinkList([
        { label: "GitHub", href: profile.links.github },
        { label: "LinkedIn", href: profile.links.linkedin },
      ]));
      launchConfetti();
    } else {
      print(`Command not found: ${command}. Type help.`, "error");
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runCommand(input.value);
    input.value = "";
  });

  document.querySelector("[data-terminal-open]")?.addEventListener("click", openTerminal);
  document.querySelector("[data-terminal-button]")?.addEventListener("click", openTerminal);

  document.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === konamiSequence[konamiProgress]) {
      konamiProgress += 1;
      if (konamiProgress === konamiSequence.length) {
        konamiProgress = 0;
        recordEasterEgg("konami-code");
        unlockAchievement("secret-seeker", 25);
        launchConfetti();
        print("Konami easter egg unlocked: Secret Seeker.");
        openTerminal();
      }
    } else {
      konamiProgress = key === konamiSequence[0] ? 1 : 0;
    }

    if (document.activeElement === input) return;
    sudoBuffer = `${sudoBuffer}${event.key}`.slice(-4).toLowerCase();
    if (sudoBuffer === "sudo") {
      sudoBuffer = "";
      openTerminal();
      input.value = "";
    }
  });

  print("Type help to list commands.", "notice");
}

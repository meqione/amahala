import { initVisits } from "./game/visits.js";
import { initSound } from "./game/sound.js";

initVisits();
initSound();
window.requestAnimationFrame(() => document.body.classList.add("page-ready"));

const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

const currentPage = window.location.pathname.endsWith("/")
  ? "index.html"
  : window.location.pathname.split("/").pop();

for (const link of document.querySelectorAll("[data-page]")) {
  if (link.dataset.page === currentPage) {
    link.setAttribute("aria-current", "page");
  }
}

function closeMenu() {
  header.dataset.open = "false";
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation menu");
}

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  header.dataset.open = String(!isExpanded);
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  menuButton.setAttribute(
    "aria-label",
    isExpanded ? "Open navigation menu" : "Close navigation menu",
  );
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.dataset.open === "true") {
    closeMenu();
    menuButton.focus();
  }
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());
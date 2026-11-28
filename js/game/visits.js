import { recordVisitedPage } from "./xp.js";

export function initVisits() {
  const pathname = window.location.pathname;
  let pageName = pathname.endsWith("/")
    ? "index.html"
    : pathname.split("/").pop() || "index.html";
  pageName = pageName.toLowerCase();
  recordVisitedPage(pageName);
}

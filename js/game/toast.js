let toastRegion;

function getToastRegion() {
  if (toastRegion?.isConnected) return toastRegion;

  toastRegion = document.createElement("div");
  toastRegion.className = "toast-region";
  toastRegion.setAttribute("aria-live", "polite");
  toastRegion.setAttribute("aria-atomic", "false");
  document.body.append(toastRegion);
  return toastRegion;
}

export function showToast(message, kind = "xp") {
  const toast = document.createElement("p");
  toast.className = `game-toast game-toast-${kind}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  getToastRegion().append(toast);

  window.setTimeout(() => {
    toast.classList.add("is-dismissed");
    toast.addEventListener("transitionend", () => toast.remove(), { once: true });
    window.setTimeout(() => toast.remove(), 300);
  }, 3200);
}

export function showXPToast(amount, reason) {
  const context = reason ? `: ${reason}` : "";
  showToast(`+${amount} XP${context}`, "xp");
}

export function showAchievementToast(name) {
  showToast(`Achievement unlocked: ${name}`, "achievement");
}
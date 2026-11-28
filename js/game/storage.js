const STORAGE_VERSION = 1;
const STORAGE_KEY = `amahala-player-one-v${STORAGE_VERSION}`;
let memoryState = null;

export function loadGameState() {
  try {
    const savedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!savedValue) return memoryState ? { ...memoryState } : null;

    const savedState = JSON.parse(savedValue);
    if (savedState.version !== STORAGE_VERSION) return null;

    memoryState = savedState;
    return { ...savedState };
  } catch {
    return memoryState ? { ...memoryState } : null;
  }
}

export function saveGameState(state) {
  memoryState = { ...state, version: STORAGE_VERSION };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
  } catch {
    // Keep the in-memory copy so the game still works for this page visit.
  }

  return { ...memoryState };
}

export function clearGameState() {
  memoryState = null;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Clearing the in-memory copy is enough when browser storage is blocked.
  }
}
export function loadFromStorage(key, fallbackValue) {
  if (typeof localStorage === "undefined") {
    return fallbackValue;
  }

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallbackValue;

    const parsed = JSON.parse(raw);

    if (Array.isArray(fallbackValue) && !Array.isArray(parsed)) {
      return fallbackValue;
    }

    return parsed;
  } catch (error) {
    console.error("Failed to load storage:", error);
    return fallbackValue;
  }
}

export function saveToStorage(key, value) {
  if (typeof localStorage === "undefined") {
    return;
  }

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Failed to save storage:", error);
  }
}

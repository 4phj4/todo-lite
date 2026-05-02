import { generateId } from "./idUtils.js";

export const DEFAULT_LIST_ID = "list_inbox";

const DEFAULT_LIST_NAME = "收集箱";

export function createList(name) {
  const trimmedName = name.trim();
  if (!trimmedName) return null;

  return {
    id: generateId(),
    name: trimmedName,
    createdAt: new Date().toISOString()
  };
}

export function createDefaultLists() {
  return [
    {
      id: DEFAULT_LIST_ID,
      name: DEFAULT_LIST_NAME,
      createdAt: new Date().toISOString()
    }
  ];
}

export function normalizeList(list) {
  return {
    id: list.id || generateId(),
    name: typeof list.name === "string" && list.name.trim() ? list.name.trim() : "Untitled list",
    createdAt: list.createdAt || new Date().toISOString()
  };
}

export function normalizeLists(lists) {
  if (!Array.isArray(lists)) return createDefaultLists();

  const normalizedLists = lists.map(normalizeList);
  if (normalizedLists.length === 0) return createDefaultLists();

  const hasDefaultList = normalizedLists.some(
    (list) => list.id === DEFAULT_LIST_ID
  );

  return hasDefaultList
    ? normalizedLists
    : [...createDefaultLists(), ...normalizedLists];
}

import { generateId } from "./idUtils.js";

const GOAL_STATUSES = ["active", "completed"];

export function createGoal({ title, description, category, startDate, endDate }) {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) return null;

  return {
    id: generateId(),
    title: trimmedTitle,
    description: description.trim(),
    category,
    startDate,
    endDate,
    status: "active",
    createdAt: new Date().toISOString()
  };
}

export function normalizeGoal(goal) {
  return {
    id: goal.id || generateId(),
    title: typeof goal.title === "string" && goal.title.trim()
      ? goal.title.trim()
      : "Untitled goal",
    description: typeof goal.description === "string" ? goal.description : "",
    category: typeof goal.category === "string" && goal.category
      ? goal.category
      : "Learning",
    startDate: typeof goal.startDate === "string" ? goal.startDate : "",
    endDate: typeof goal.endDate === "string" ? goal.endDate : "",
    status: GOAL_STATUSES.includes(goal.status) ? goal.status : "active",
    createdAt: goal.createdAt || new Date().toISOString()
  };
}

export function normalizeGoals(goals) {
  if (!Array.isArray(goals)) return [];

  return goals.map(normalizeGoal);
}

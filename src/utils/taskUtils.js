import { generateId } from "./idUtils.js";
import { DEFAULT_LIST_ID } from "./listUtils.js";

const PRIORITY_VALUES = ["high", "medium", "low"];
const PRIORITY_WEIGHT = {
  high: 0,
  medium: 1,
  low: 2
};

export function createTask(
  title,
  dueDate = null,
  priority = "medium",
  listId = DEFAULT_LIST_ID,
  goalMeta = {}
) {
  return {
    id: generateId(),
    title: title.trim(),
    status: "todo",
    createdAt: new Date().toISOString(),
    completedAt: null,
    dueDate: dueDate || null,
    dueTime: null,
    priority: normalizePriority(priority),
    listId: listId || DEFAULT_LIST_ID,
    goalId: normalizeGoalId(goalMeta.goalId),
    dayIndex: normalizeDayIndex(goalMeta.dayIndex)
  };
}

export function normalizeTask(task, defaultListId = DEFAULT_LIST_ID) {
  return {
    id: task.id || generateId(),
    title: typeof task.title === "string" ? task.title : "Untitled task",
    status: task.status === "completed" ? "completed" : "todo",
    createdAt: task.createdAt || new Date().toISOString(),
    completedAt: task.completedAt || null,
    dueDate: typeof task.dueDate === "string" && task.dueDate ? task.dueDate : null,
    dueTime: typeof task.dueTime === "string" && task.dueTime ? task.dueTime : null,
    priority: normalizePriority(task.priority),
    listId: typeof task.listId === "string" && task.listId ? task.listId : defaultListId,
    goalId: normalizeGoalId(task.goalId),
    dayIndex: normalizeDayIndex(task.dayIndex)
  };
}

export function normalizeTasks(tasks, defaultListId = DEFAULT_LIST_ID) {
  if (!Array.isArray(tasks)) return [];

  return tasks.map((task) => normalizeTask(task, defaultListId));
}

export function getTodayDateString() {
  return getDateStringFromOffset(0);
}

export function getDateStringFromOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getNextSevenDateStrings() {
  return Array.from({ length: 7 }, (_, index) =>
    getDateStringFromOffset(index)
  );
}

export function groupTasksByDueDate(tasks, dateStrings) {
  return dateStrings
    .map((date) => ({
      date,
      tasks: sortTasksByPriority(
        tasks.filter((task) => task.dueDate === date)
      )
    }))
    .filter((group) => group.tasks.length > 0);
}

export function sortTasksByPriority(tasks) {
  return tasks
    .map((task, index) => ({ task, index }))
    .sort((left, right) => {
      const priorityDiff =
        PRIORITY_WEIGHT[left.task.priority] - PRIORITY_WEIGHT[right.task.priority];

      if (priorityDiff !== 0) {
        return priorityDiff;
      }

      return left.index - right.index;
    })
    .map((entry) => entry.task);
}

function normalizePriority(priority) {
  return PRIORITY_VALUES.includes(priority) ? priority : "medium";
}

function normalizeGoalId(goalId) {
  return typeof goalId === "string" && goalId ? goalId : null;
}

function normalizeDayIndex(dayIndex) {
  return Number.isInteger(dayIndex) && dayIndex > 0 ? dayIndex : null;
}

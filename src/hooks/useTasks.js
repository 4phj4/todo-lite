import { useEffect, useMemo, useState } from "react";
import { STORAGE_KEYS } from "../constants/storageKeys.js";
import { loadFromStorage, saveToStorage } from "../utils/storage.js";
import { DEFAULT_LIST_ID } from "../utils/listUtils.js";
import {
  createTask,
  getNextSevenDateStrings,
  getTodayDateString,
  groupTasksByDueDate,
  normalizeTasks,
  sortTasksByPriority
} from "../utils/taskUtils.js";

export function useTasks(defaultListId = DEFAULT_LIST_ID) {
  const [tasks, setTasks] = useState(() => {
    const savedTasks = loadFromStorage(STORAGE_KEYS.TASKS, []);
    return normalizeTasks(savedTasks, defaultListId);
  });

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TASKS, tasks);
  }, [tasks]);

  const todoTasks = useMemo(() => {
    return sortTasksByPriority(
      tasks.filter((task) => task.status === "todo")
    );
  }, [tasks]);

  const completedTasks = useMemo(() => {
    return tasks.filter((task) => task.status === "completed");
  }, [tasks]);

  const todayTasks = useMemo(() => {
    const today = getTodayDateString();

    return sortTasksByPriority(
      tasks.filter(
        (task) => task.status === "todo" && task.dueDate === today
      )
    );
  }, [tasks]);

  const overdueTasks = useMemo(() => {
    const today = getTodayDateString();

    return sortTasksByPriority(
      tasks.filter(
        (task) =>
          task.status === "todo" && task.dueDate && task.dueDate < today
      )
    );
  }, [tasks]);

  const nextSevenDayGroups = useMemo(() => {
    const dateStrings = getNextSevenDateStrings();
    const nextSevenTasks = tasks.filter(
      (task) =>
        task.status === "todo" &&
        task.dueDate &&
        dateStrings.includes(task.dueDate)
    );

    return groupTasksByDueDate(nextSevenTasks, dateStrings);
  }, [tasks]);

  const taskStats = useMemo(
    () => ({
      todoCount: todoTasks.length,
      completedCount: completedTasks.length,
      todayCount: todayTasks.length,
      overdueCount: overdueTasks.length
    }),
    [todoTasks, completedTasks, todayTasks, overdueTasks]
  );

  function getTasksByListId(listId) {
    return sortTasksByPriority(
      tasks.filter(
        (task) => task.status === "todo" && task.listId === listId
      )
    );
  }

  function getTasksByGoalId(goalId) {
    return tasks
      .filter((task) => task.goalId === goalId)
      .map((task, index) => ({ task, index }))
      .sort((left, right) => {
        const leftDay = left.task.dayIndex || Number.MAX_SAFE_INTEGER;
        const rightDay = right.task.dayIndex || Number.MAX_SAFE_INTEGER;
        const dayDiff = leftDay - rightDay;

        if (dayDiff !== 0) {
          return dayDiff;
        }

        return left.index - right.index;
      })
      .map((entry) => entry.task);
  }

  function addTask(title, dueDate, priority, listId) {
    const newTask = createTask(title, dueDate, priority, listId || defaultListId);
    setTasks((prevTasks) => [newTask, ...prevTasks]);
  }

  function addGoalTask(title, dueDate, goalId, dayIndex) {
    const newTask = createTask(title, dueDate, "medium", defaultListId, {
      goalId,
      dayIndex
    });

    setTasks((prevTasks) => [newTask, ...prevTasks]);
  }

  function addGoalTasks(goalTasks) {
    if (!Array.isArray(goalTasks) || goalTasks.length === 0) return;

    const newTasks = goalTasks
      .map((goalTask) =>
        createTask(goalTask.title || "", goalTask.dueDate, "medium", defaultListId, {
          goalId: goalTask.goalId,
          dayIndex: goalTask.dayIndex
        })
      )
      .filter((task) => task.title);

    if (newTasks.length === 0) return;

    setTasks((prevTasks) => [...newTasks, ...prevTasks]);
  }

  function completeTask(id) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              status: "completed",
              completedAt: new Date().toISOString()
            }
          : task
      )
    );
  }

  function deleteTask(id) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  }

  function deleteTasksByGoalId(goalId) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.goalId !== goalId));
  }

  function moveTasksToList(fromListId, toListId) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.listId === fromListId
          ? {
              ...task,
              listId: toListId
            }
          : task
      )
    );
  }

  function updateTaskDueDate(id, dueDate) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              dueDate: dueDate || null
            }
          : task
      )
    );
  }

  function updateTaskDueTime(id, dueTime) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              dueTime: dueTime || null
            }
          : task
      )
    );
  }

  function updateTaskTitle(id, title) {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              title: trimmedTitle
            }
          : task
      )
    );
  }

  return {
    tasks,
    todoTasks,
    completedTasks,
    todayTasks,
    overdueTasks,
    nextSevenDayGroups,
    taskStats,
    addTask,
    addGoalTask,
    addGoalTasks,
    completeTask,
    deleteTask,
    deleteTasksByGoalId,
    moveTasksToList,
    updateTaskDueDate,
    updateTaskDueTime,
    updateTaskTitle,
    getTasksByListId,
    getTasksByGoalId
  };
}

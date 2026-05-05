import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "../constants/storageKeys.js";
import { createGoal, normalizeGoals } from "../utils/goalUtils.js";
import { loadFromStorage, saveToStorage } from "../utils/storage.js";

export function useGoals() {
  const [goals, setGoals] = useState(() => {
    const savedGoals = loadFromStorage(STORAGE_KEYS.GOALS, []);
    return normalizeGoals(savedGoals);
  });

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.GOALS, goals);
  }, [goals]);

  function addGoal(goalData) {
    const newGoal = createGoal(goalData);
    if (!newGoal) return null;

    setGoals((prevGoals) => [newGoal, ...prevGoals]);
    return newGoal;
  }

  function completeGoal(id) {
    setGoals((prevGoals) =>
      prevGoals.map((goal) =>
        goal.id === id
          ? {
              ...goal,
              status: goal.status === "completed" ? "active" : "completed"
            }
          : goal
      )
    );
  }

  function deleteGoal(id) {
    setGoals((prevGoals) => prevGoals.filter((goal) => goal.id !== id));
  }

  return {
    goals,
    addGoal,
    completeGoal,
    deleteGoal
  };
}

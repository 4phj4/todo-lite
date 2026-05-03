import { useState } from "react";

export function GoalTaskInput({ goal, onAddGoalTask }) {
  const [title, setTitle] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle || !goal) return;

    const dueDate = getTodayDateString();
    onAddGoalTask(trimmedTitle, dueDate, goal.id, getDayIndex(goal.startDate, dueDate));
    setTitle("");
  }

  return (
    <form
      className="goal-task-input"
      aria-label={`Add task for ${goal.title}`}
      onSubmit={handleSubmit}
    >
      <input
        type="text"
        placeholder="New task"
        aria-label="Goal task title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <button type="submit" aria-label="Add goal task">
        +
      </button>
    </form>
  );
}

function getTodayDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDayIndex(startDate, dueDate) {
  if (!startDate) return 1;

  const start = new Date(`${startDate}T00:00:00`);
  const due = new Date(`${dueDate}T00:00:00`);
  const oneDay = 24 * 60 * 60 * 1000;
  const diff = Math.floor((due - start) / oneDay) + 1;

  return Math.max(diff, 1);
}

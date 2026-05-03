import { useState } from "react";

export function GoalTaskInput({ goal, onAddGoalTask }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle || !dueDate || !goal) return;

    onAddGoalTask(trimmedTitle, dueDate, goal.id, getDayIndex(goal.startDate, dueDate));
    setTitle("");
    setDueDate("");
  }

  return (
    <form
      className="goal-task-input"
      aria-label={`Add task for ${goal.title}`}
      onSubmit={handleSubmit}
    >
      <input
        type="text"
        placeholder="Goal task title"
        aria-label="Goal task title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <input
        type="date"
        aria-label="Goal task due date"
        value={dueDate}
        onChange={(event) => setDueDate(event.target.value)}
      />
      <button type="submit">Add task</button>
    </form>
  );
}

function getDayIndex(startDate, dueDate) {
  if (!startDate) return 1;

  const start = new Date(`${startDate}T00:00:00`);
  const due = new Date(`${dueDate}T00:00:00`);
  const oneDay = 24 * 60 * 60 * 1000;
  const diff = Math.floor((due - start) / oneDay) + 1;

  return Math.max(diff, 1);
}

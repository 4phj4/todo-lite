import { useState } from "react";

const GOAL_CATEGORIES = ["Learning", "Health", "Writing", "Project", "Other"];

export function GoalInput({ onAddGoal }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(GOAL_CATEGORIES[0]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onAddGoal({
      title: trimmedTitle,
      description,
      category,
      startDate,
      endDate
    });

    setTitle("");
    setDescription("");
    setCategory(GOAL_CATEGORIES[0]);
    setStartDate("");
    setEndDate("");
  }

  return (
    <form className="goal-input" aria-label="Create goal" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Goal title"
        aria-label="Goal title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <input
        type="text"
        placeholder="Description"
        aria-label="Goal description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <select
        aria-label="Goal category"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
      >
        {GOAL_CATEGORIES.map((item) => (
          <option value={item} key={item}>
            {item}
          </option>
        ))}
      </select>
      <input
        type="date"
        aria-label="Goal start date"
        value={startDate}
        onChange={(event) => setStartDate(event.target.value)}
      />
      <input
        type="date"
        aria-label="Goal end date"
        value={endDate}
        onChange={(event) => setEndDate(event.target.value)}
      />
      <button type="submit" aria-label="Add goal">
        +
      </button>
    </form>
  );
}

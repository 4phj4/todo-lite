import { useEffect, useState } from "react";

export function TaskInput({ lists, defaultListId, onAddTask }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("medium");
  const [listId, setListId] = useState(defaultListId);

  useEffect(() => {
    const listExists = lists.some((list) => list.id === listId);

    if (!listExists) {
      setListId(defaultListId);
    }
  }, [defaultListId, listId, lists]);

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onAddTask(trimmedTitle, dueDate || null, priority, listId);
    setTitle("");
    setDueDate("");
    setPriority("medium");
    setListId(defaultListId);
  }

  return (
    <form className="quick-add" aria-label="Add task" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Add a task"
        aria-label="Add a task"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <input
        type="date"
        aria-label="Due date"
        value={dueDate}
        onChange={(event) => setDueDate(event.target.value)}
      />
      <select
        aria-label="Priority"
        value={priority}
        onChange={(event) => setPriority(event.target.value)}
      >
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <select
        aria-label="List"
        value={listId}
        onChange={(event) => setListId(event.target.value)}
      >
        {lists.map((list) => (
          <option value={list.id} key={list.id}>
            {list.name}
          </option>
        ))}
      </select>
      <button type="submit">Add</button>
    </form>
  );
}

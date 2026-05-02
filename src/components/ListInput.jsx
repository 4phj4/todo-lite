import { useState } from "react";

export function ListInput({ onAddList }) {
  const [name, setName] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) return;

    onAddList(trimmedName);
    setName("");
  }

  return (
    <form className="list-input" aria-label="Add list" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="New list"
        aria-label="New list name"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <button type="submit">Add</button>
    </form>
  );
}

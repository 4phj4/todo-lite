import { ListInput } from "./ListInput.jsx";

const navItems = [
  { label: "All", value: "all" },
  { label: "Today", value: "today" },
  { label: "Next 7 Days", value: "nextSeven" },
  { label: "Completed", value: "completed" }
];

export function Sidebar({
  currentView,
  selectedListId,
  lists,
  onAddList,
  onChangeView,
  onSelectList
}) {
  return (
    <aside className="sidebar" aria-label="Todo navigation">
      <div className="brand">
        <h1>Todo Lite</h1>
      </div>

      <nav className="nav-list" aria-label="Task views">
        {navItems.map((item) => (
          <button
            className={`nav-item ${
              currentView === item.value ? "nav-item-active" : ""
            }`}
            type="button"
            key={item.value}
            onClick={() => onChangeView(item.value)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <section className="sidebar-section" aria-labelledby="lists-title">
        <h2 id="lists-title">Lists</h2>
        <ListInput onAddList={onAddList} />
        <ul className="list-nav">
          {lists.map((list) => (
            <li key={list.id}>
              <button
                className={`list-nav-item ${
                  selectedListId === list.id ? "list-nav-item-active" : ""
                }`}
                type="button"
                onClick={() => onSelectList(list.id)}
              >
                {list.name}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}

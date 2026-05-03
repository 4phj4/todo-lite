export function ModeNav({ currentMode, onChangeMode }) {
  return (
    <header className="mode-nav" aria-label="App mode navigation">
      <div className="mode-nav-inner">
        <h1>Todo Lite</h1>
        <nav className="mode-tabs" aria-label="Modes">
          <button
            className={`mode-tab ${
              currentMode === "tasks" ? "mode-tab-active" : ""
            }`}
            type="button"
            onClick={() => onChangeMode("tasks")}
          >
            Tasks
          </button>
          <button
            className={`mode-tab ${
              currentMode === "goals" ? "mode-tab-active" : ""
            }`}
            type="button"
            onClick={() => onChangeMode("goals")}
          >
            Goals
          </button>
        </nav>
      </div>
    </header>
  );
}

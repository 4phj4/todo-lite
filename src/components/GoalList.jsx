export function GoalList({ goals, selectedGoalId, onSelectGoal }) {
  if (goals.length === 0) {
    return (
      <div className="goal-list-empty">
        <p>No goals yet.</p>
      </div>
    );
  }

  return (
    <ul className="goal-list" aria-label="Goals">
      {goals.map((goal) => (
        <li className="goal-item" key={goal.id}>
          <button
            className={`goal-select-button ${
              selectedGoalId === goal.id ? "goal-select-button-active" : ""
            }`}
            type="button"
            onClick={() => onSelectGoal(goal.id)}
          >
            <span>
              <span className="goal-title">{goal.title}</span>
              {goal.description ? (
                <span className="goal-description">{goal.description}</span>
              ) : null}
              <span className="goal-meta">
                {goal.category} · {formatDateRange(goal.startDate, goal.endDate)}
              </span>
            </span>
            <span className="goal-status">{formatStatus(goal.status)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function formatDateRange(startDate, endDate) {
  if (startDate && endDate) {
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  }

  if (startDate) {
    return `Starts ${formatDate(startDate)}`;
  }

  if (endDate) {
    return `Ends ${formatDate(endDate)}`;
  }

  return "No dates";
}

function formatDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  const paddedMonth = String(month).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");

  return `${year}/${paddedMonth}/${paddedDay}`;
}

function formatStatus(status) {
  return status === "completed" ? "Completed" : "Active";
}

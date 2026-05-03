import { GoalTaskInput } from "./GoalTaskInput.jsx";

export function GoalDetail({ goal, goalTasks = [], onAddGoalTask }) {
  if (!goal) {
    return (
      <div className="goal-detail-empty">
        <p>Select a goal to view details.</p>
      </div>
    );
  }

  return (
    <article className="goal-detail" aria-labelledby="goal-detail-title">
      <div className="goal-detail-header">
        <div>
          <p className="workspace-label">Goal detail</p>
          <h3 id="goal-detail-title">{goal.title}</h3>
        </div>
        <span className="goal-status">{formatStatus(goal.status)}</span>
      </div>

      <dl className="goal-detail-list">
        <div>
          <dt>Description</dt>
          <dd>{goal.description || "No description"}</dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{goal.category}</dd>
        </div>
        <div>
          <dt>Start date</dt>
          <dd>{goal.startDate ? formatDate(goal.startDate) : "Not set"}</dd>
        </div>
        <div>
          <dt>End date</dt>
          <dd>{goal.endDate ? formatDate(goal.endDate) : "Not set"}</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{formatDateTime(goal.createdAt)}</dd>
        </div>
      </dl>

      <section className="goal-task-section" aria-labelledby="goal-tasks-title">
        <h4 id="goal-tasks-title">Goal tasks</h4>
        <GoalTaskInput goal={goal} onAddGoalTask={onAddGoalTask} />
        {goalTasks.length > 0 ? (
          <ul className="goal-task-list" aria-label={`${goal.title} tasks`}>
            {goalTasks.map((task) => (
              <li className="goal-task-item" key={task.id}>
                <div>
                  <p className="goal-task-title">{task.title}</p>
                  <p className="goal-meta">
                    Day {task.dayIndex || "-"} · Due{" "}
                    {task.dueDate ? formatDate(task.dueDate) : "Not set"}
                  </p>
                </div>
                <span className="goal-status">{formatStatus(task.status)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="goal-task-empty">
            <p>No tasks for this goal yet.</p>
          </div>
        )}
      </section>
    </article>
  );
}

function formatDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  const paddedMonth = String(month).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");

  return `${year}/${paddedMonth}/${paddedDay}`;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatStatus(status) {
  return status === "completed" ? "Completed" : "Active";
}

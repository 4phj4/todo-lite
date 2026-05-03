import { GoalTaskInput } from "./GoalTaskInput.jsx";

export function GoalDetail({
  goal,
  goalTasks = [],
  onAddGoalTask,
  onCompleteTask,
  onDeleteTask
}) {
  if (!goal) {
    return (
      <div className="goal-detail-empty">
        <p>Select a goal to view details.</p>
      </div>
    );
  }

  const progress = getGoalProgress(goal, goalTasks);
  const upcomingGroups = getUpcomingGoalTaskGroups(goalTasks);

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

      <dl className="goal-progress-list" aria-label="Goal progress">
        <div>
          <dt>Total tasks</dt>
          <dd>{progress.totalTasks}</dd>
        </div>
        <div>
          <dt>Completed</dt>
          <dd>{progress.completedTasks}</dd>
        </div>
        <div>
          <dt>Completion</dt>
          <dd>{progress.completionPercent}%</dd>
        </div>
        <div>
          <dt>Current day</dt>
          <dd>{progress.currentDay ? `Day ${progress.currentDay}` : "Not set"}</dd>
        </div>
      </dl>

      <section
        className="goal-upcoming-section"
        aria-labelledby="goal-upcoming-title"
      >
        <h4 id="goal-upcoming-title">Next 7 days</h4>
        {upcomingGroups.length > 0 ? (
          <div className="goal-upcoming-groups">
            {upcomingGroups.map((group) => (
              <section className="goal-upcoming-group" key={group.date}>
                <h5>{formatDate(group.date)}</h5>
                <ul className="goal-upcoming-list">
                  {group.tasks.map((task) => (
                    <li className="goal-upcoming-item" key={task.id}>
                      <span>{task.title}</span>
                      <span className="goal-meta">Day {task.dayIndex || "-"}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="goal-task-empty">
            <p>No upcoming tasks in the next 7 days.</p>
          </div>
        )}
      </section>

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
                <div className="goal-task-actions">
                  <span className="goal-status">{formatStatus(task.status)}</span>
                  {task.status !== "completed" ? (
                    <button
                      className="task-action-button"
                      type="button"
                      onClick={() => onCompleteTask(task.id)}
                    >
                      Complete
                    </button>
                  ) : null}
                  <button
                    className="task-action-button task-delete-button"
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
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

function getUpcomingGoalTaskGroups(goalTasks) {
  const dateStrings = getNextSevenDateStrings();
  const upcomingTasks = goalTasks.filter(
    (task) =>
      task.status === "todo" &&
      task.dueDate &&
      dateStrings.includes(task.dueDate)
  );

  return dateStrings
    .map((date) => ({
      date,
      tasks: upcomingTasks.filter((task) => task.dueDate === date)
    }))
    .filter((group) => group.tasks.length > 0);
}

function getNextSevenDateStrings() {
  return Array.from({ length: 7 }, (_, index) =>
    getDateStringFromOffset(index)
  );
}

function getDateStringFromOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getGoalProgress(goal, goalTasks) {
  const totalTasks = goalTasks.length;
  const completedTasks = goalTasks.filter(
    (task) => task.status === "completed"
  ).length;
  const completionPercent =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return {
    totalTasks,
    completedTasks,
    completionPercent,
    currentDay: getCurrentDay(goal.startDate)
  };
}

function getCurrentDay(startDate) {
  if (!startDate) return null;

  const start = new Date(`${startDate}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const oneDay = 24 * 60 * 60 * 1000;
  const diff = Math.floor((today - start) / oneDay) + 1;

  return Math.max(diff, 1);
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

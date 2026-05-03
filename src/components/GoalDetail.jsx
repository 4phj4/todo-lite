import { useState } from "react";
import { GoalTaskInput } from "./GoalTaskInput.jsx";

export function GoalDetail({
  goal,
  goalTasks = [],
  onAddGoalTask,
  onCompleteTask,
  onDeleteTask,
  onUpdateTaskDueDate
}) {
  const [openMenuTaskId, setOpenMenuTaskId] = useState(null);

  if (!goal) {
    return (
      <div className="goal-detail-empty">
        <p>Select a goal to view details.</p>
      </div>
    );
  }

  const progress = getGoalProgress(goalTasks);

  function toggleMenu(taskId) {
    setOpenMenuTaskId((currentTaskId) =>
      currentTaskId === taskId ? null : taskId
    );
  }

  function completeTask(taskId) {
    onCompleteTask(taskId);
    setOpenMenuTaskId(null);
  }

  function deleteTask(taskId) {
    onDeleteTask(taskId);
    setOpenMenuTaskId(null);
  }

  return (
    <article className="goal-detail" aria-label={`${goal.title} details`}>
      <dl className="goal-progress-list" aria-label="Goal progress">
        <div>
          <dt>Total</dt>
          <dd>{progress.totalTasks}</dd>
        </div>
        <div>
          <dt>Done</dt>
          <dd>{progress.completedTasks}</dd>
        </div>
        <div>
          <dt>Progress</dt>
          <dd>{progress.completionPercent}%</dd>
        </div>
      </dl>

      <section className="goal-task-section" aria-labelledby={`goal-tasks-${goal.id}`}>
        <h4 id={`goal-tasks-${goal.id}`}>Tasks</h4>
        <GoalTaskInput goal={goal} onAddGoalTask={onAddGoalTask} />
        {goalTasks.length > 0 ? (
          <ul className="goal-task-list" aria-label={`${goal.title} tasks`}>
            {goalTasks.map((task) => (
              <li className="goal-task-item" key={task.id}>
                <p className="goal-task-title">{task.title}</p>
                <div className="goal-task-menu-wrap">
                  <button
                    className="goal-task-menu-button"
                    type="button"
                    aria-label={`Open menu for ${task.title}`}
                    onClick={() => toggleMenu(task.id)}
                  >
                    ...
                  </button>
                  {openMenuTaskId === task.id ? (
                    <div className="goal-task-menu">
                      {task.status !== "completed" ? (
                        <button
                          type="button"
                          onClick={() => completeTask(task.id)}
                        >
                          Complete
                        </button>
                      ) : null}
                      <label>
                        Set date
                        <input
                          type="date"
                          value={task.dueDate || ""}
                          onChange={(event) =>
                            onUpdateTaskDueDate(task.id, event.target.value || null)
                          }
                        />
                      </label>
                      <button
                        className="goal-task-menu-delete"
                        type="button"
                        onClick={() => deleteTask(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="goal-task-empty">
            <p>No tasks yet.</p>
          </div>
        )}
      </section>
    </article>
  );
}

function getGoalProgress(goalTasks) {
  const totalTasks = goalTasks.length;
  const completedTasks = goalTasks.filter(
    (task) => task.status === "completed"
  ).length;
  const completionPercent =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return {
    totalTasks,
    completedTasks,
    completionPercent
  };
}

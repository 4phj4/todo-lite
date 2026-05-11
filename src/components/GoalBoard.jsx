import { useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog.jsx";
import { GoalDetail } from "./GoalDetail.jsx";
import { GoalInput } from "./GoalInput.jsx";

const GOAL_COLUMNS = ["Learning", "Health", "Writing", "Project", "Other"];

export function GoalBoard({
  goals,
  selectedGoalId,
  onAddGoal,
  onCompleteGoal,
  onDeleteGoal,
  onOpenAIPlanner,
  onSelectGoal,
  onAddGoalTask,
  onCompleteTask,
  onDeleteTask,
  onUpdateTaskDueDate,
  getTasksByGoalId
}) {
  const [goalToDelete, setGoalToDelete] = useState(null);

  function confirmDeleteGoal() {
    if (!goalToDelete) return;

    onDeleteGoal(goalToDelete.id);
    setGoalToDelete(null);
  }

  return (
    <main className="goal-page" aria-labelledby="goal-page-title">
      <section className="goal-page-toolbar">
        <div className="goal-page-heading">
          <div>
            <p className="workspace-label">Long-term planning</p>
            <h2 id="goal-page-title">Goals</h2>
          </div>
          <button
            className="open-ai-planner-button"
            type="button"
            onClick={onOpenAIPlanner}
          >
            前往AI规划—&gt;
          </button>
        </div>
        <GoalInput onAddGoal={onAddGoal} />
      </section>

      <section className="goal-board" aria-label="Goal board">
        {GOAL_COLUMNS.map((category) => {
          const columnGoals = goals.filter((goal) => goal.category === category);

          return (
            <section className="goal-column" key={category}>
              <div className="goal-column-header">
                <h3>{category}</h3>
                <span>{columnGoals.length}</span>
              </div>

              <div className="goal-column-list">
                {columnGoals.length > 0 ? (
                  columnGoals.map((goal) => {
                    const isSelected = selectedGoalId === goal.id;
                    const goalTasks = getTasksByGoalId(goal.id);

                    return (
                      <article
                        className={`goal-board-card ${
                          goal.status === "completed"
                            ? "goal-board-card-completed"
                            : ""
                        }`}
                        key={goal.id}
                      >
                        <button
                          className={`goal-card-button ${
                            isSelected ? "goal-card-button-active" : ""
                          }`}
                          type="button"
                          onClick={() => onSelectGoal(goal.id)}
                        >
                          <span>
                            <span className="goal-title">{goal.title}</span>
                            {goal.description ? (
                              <span className="goal-description">
                                {goal.description}
                              </span>
                            ) : null}
                            <span className="goal-meta">
                              {formatDateRange(goal.startDate, goal.endDate)}
                            </span>
                          </span>
                          <span className="goal-status">
                            {formatStatus(goal.status)}
                          </span>
                        </button>
                        <div className="goal-card-actions">
                          <button
                            className="goal-complete-button"
                            type="button"
                            aria-label={`Complete ${goal.title} goal`}
                            onClick={() => onCompleteGoal(goal.id)}
                          >
                            {goal.status === "completed" ? "✔" : ""}
                          </button>
                          <button
                            className="icon-delete-button"
                            type="button"
                            aria-label={`Delete ${goal.title} goal`}
                            onClick={() => setGoalToDelete(goal)}
                          >
                            🗑
                          </button>
                        </div>

                        {isSelected ? (
                          <GoalDetail
                            goal={goal}
                            goalTasks={goalTasks}
                            onAddGoalTask={onAddGoalTask}
                            onCompleteTask={onCompleteTask}
                            onDeleteTask={onDeleteTask}
                            onUpdateTaskDueDate={onUpdateTaskDueDate}
                          />
                        ) : null}
                      </article>
                    );
                  })
                ) : (
                  <div className="goal-column-empty">
                    <p>No goals.</p>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </section>
      {goalToDelete ? (
        <ConfirmDialog
          message={`是否确认删除${goalToDelete.title}目标？`}
          onCancel={() => setGoalToDelete(null)}
          onConfirm={confirmDeleteGoal}
        />
      ) : null}
    </main>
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

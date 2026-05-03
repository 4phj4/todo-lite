import { useState } from "react";

export function TaskItem({
  task,
  view,
  lists = [],
  onCompleteTask,
  onDeleteTask,
  onUpdateTaskDueDate,
  onUpdateTaskDueTime,
  onUpdateTaskTitle
}) {
  const isCompletedTask = task.status === "completed";
  const isTodayView = view === "today";
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);

  function startEditingTitle() {
    setDraftTitle(task.title);
    setIsEditingTitle(true);
  }

  function saveTitle() {
    const trimmedTitle = draftTitle.trim();
    if (!trimmedTitle) return;

    onUpdateTaskTitle(task.id, trimmedTitle);
    setIsEditingTitle(false);
  }

  function cancelEditingTitle() {
    setDraftTitle(task.title);
    setIsEditingTitle(false);
  }

  function handleTitleKeyDown(event) {
    if (event.key === "Enter") {
      saveTitle();
    }

    if (event.key === "Escape") {
      cancelEditingTitle();
    }
  }

  return (
    <li className="task-item">
      <div className="task-item-content">
        {isEditingTitle ? (
          <div className="task-title-edit">
            <input
              className="task-title-input"
              type="text"
              aria-label={`Edit title for ${task.title}`}
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              onKeyDown={handleTitleKeyDown}
            />
            <div className="task-title-edit-actions">
              <button
                className="task-action-button"
                type="button"
                onClick={saveTitle}
              >
                Save
              </button>
              <button
                className="task-action-button"
                type="button"
                onClick={cancelEditingTitle}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="task-title">{task.title}</p>
        )}
        {task.dueDate ? (
          <p className="task-meta">截止时间{formatDueDateTime(task)}</p>
        ) : null}
        <p className={`task-priority task-priority-${task.priority}`}>
          优先级{formatPriority(task.priority)}
        </p>
        <p className="task-meta">清单 {getListName(lists, task.listId)}</p>
        {isCompletedTask && task.completedAt ? (
          <p className="task-meta">Completed at {formatDateTime(task.completedAt)}</p>
        ) : null}
      </div>

      <div className="task-actions">
        {!isEditingTitle ? (
          <button
            className="task-action-button"
            type="button"
            onClick={startEditingTitle}
          >
            Edit
          </button>
        ) : null}
        {isTodayView ? (
          <input
            className="task-date-input"
            type="time"
            aria-label={`Edit due time for ${task.title}`}
            value={task.dueTime || ""}
            onChange={(event) =>
              onUpdateTaskDueTime(task.id, event.target.value || null)
            }
          />
        ) : (
          <input
            className="task-date-input"
            type="date"
            aria-label={`Edit due date for ${task.title}`}
            value={task.dueDate || ""}
            onChange={(event) =>
              onUpdateTaskDueDate(task.id, event.target.value || null)
            }
          />
        )}
        {!isCompletedTask ? (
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
  );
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

function formatDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  const paddedMonth = String(month).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");

  return `${year}/${paddedMonth}/${paddedDay}`;
}

function formatDueDateTime(task) {
  const date = formatDate(task.dueDate);

  return task.dueTime ? `${date} ${task.dueTime}` : date;
}

function formatPriority(priority) {
  if (priority === "high") return "High";
  if (priority === "low") return "Low";

  return "Medium";
}

function getListName(lists, listId) {
  const list = lists.find((item) => item.id === listId);

  return list ? list.name : "未知清单";
}

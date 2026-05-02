import { TaskItem } from "./TaskItem.jsx";

export function TaskList({
  tasks,
  view,
  emptyMessage,
  lists,
  onCompleteTask,
  onDeleteTask,
  onUpdateTaskDueDate,
  onUpdateTaskDueTime,
  onUpdateTaskTitle
}) {
  if (tasks.length === 0) {
    return (
      <div className="task-list-empty">
        <p>{emptyMessage || getEmptyMessage(view)}</p>
      </div>
    );
  }

  return (
    <ul className="task-list" aria-label={`${view} tasks`}>
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          view={view}
          lists={lists}
          onCompleteTask={onCompleteTask}
          onDeleteTask={onDeleteTask}
          onUpdateTaskDueDate={onUpdateTaskDueDate}
          onUpdateTaskDueTime={onUpdateTaskDueTime}
          onUpdateTaskTitle={onUpdateTaskTitle}
        />
      ))}
    </ul>
  );
}

function getEmptyMessage(view) {
  if (view === "today") {
    return "No tasks due today.";
  }

  if (view === "completed") {
    return "No completed tasks yet.";
  }

  return "No tasks yet. Add one to get started.";
}

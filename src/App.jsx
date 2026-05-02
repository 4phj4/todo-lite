import { useState } from "react";
import { Layout } from "./components/Layout.jsx";
import { StatsBar } from "./components/StatsBar.jsx";
import { TaskInput } from "./components/TaskInput.jsx";
import { TaskList } from "./components/TaskList.jsx";
import { useLists } from "./hooks/useLists.js";
import { useTasks } from "./hooks/useTasks.js";
import { DEFAULT_LIST_ID } from "./utils/listUtils.js";

const VIEW = {
  TODAY: "today",
  NEXT_SEVEN: "nextSeven",
  ALL: "all",
  COMPLETED: "completed",
  LIST: "list"
};

export default function App() {
  const [currentView, setCurrentView] = useState(VIEW.ALL);
  const [selectedListId, setSelectedListId] = useState(null);
  const { lists, addList } = useLists();
  const defaultList = lists.find((list) => list.id === DEFAULT_LIST_ID) || lists[0];
  const defaultListId = defaultList?.id || DEFAULT_LIST_ID;
  const {
    todayTasks,
    overdueTasks,
    nextSevenDayGroups,
    todoTasks,
    completedTasks,
    taskStats,
    addTask,
    completeTask,
    deleteTask,
    updateTaskDueDate,
    updateTaskTitle,
    getTasksByListId
  } = useTasks(defaultListId);

  const selectedList = lists.find((list) => list.id === selectedListId);
  const visibleTasks = getVisibleTasks(currentView, {
    todayTasks,
    todoTasks,
    completedTasks,
    selectedListTasks: selectedListId ? getTasksByListId(selectedListId) : []
  });
  const viewTitle = getViewTitle(currentView, selectedList);

  function changeView(view) {
    setCurrentView(view);
    setSelectedListId(null);
  }

  function selectList(listId) {
    setCurrentView(VIEW.LIST);
    setSelectedListId(listId);
  }

  return (
    <Layout
      currentView={currentView}
      selectedListId={selectedListId}
      lists={lists}
      onAddList={addList}
      onChangeView={changeView}
      onSelectList={selectList}
    >
      <section className="workspace" aria-labelledby="workspace-title">
        <div className="workspace-header">
          <p className="workspace-label">{viewTitle}</p>
          <h2 id="workspace-title">Tasks</h2>
        </div>

        <StatsBar stats={taskStats} />

        {currentView === VIEW.ALL ? (
          <TaskInput
            lists={lists}
            defaultListId={defaultListId}
            onAddTask={addTask}
          />
        ) : null}

        {currentView === VIEW.TODAY ? (
          <div className="today-sections">
            <section className="task-section" aria-labelledby="today-section-title">
              <h3 id="today-section-title">Today</h3>
              <TaskList
                tasks={todayTasks}
                view={currentView}
                emptyMessage="No tasks due today."
                onCompleteTask={completeTask}
                onDeleteTask={deleteTask}
                onUpdateTaskDueDate={updateTaskDueDate}
                onUpdateTaskTitle={updateTaskTitle}
                lists={lists}
              />
            </section>

            <section className="task-section task-section-overdue" aria-labelledby="overdue-section-title">
              <h3 id="overdue-section-title">Overdue</h3>
              <TaskList
                tasks={overdueTasks}
                view={currentView}
                emptyMessage="No overdue tasks."
                onCompleteTask={completeTask}
                onDeleteTask={deleteTask}
                onUpdateTaskDueDate={updateTaskDueDate}
                onUpdateTaskTitle={updateTaskTitle}
                lists={lists}
              />
            </section>
          </div>
        ) : currentView === VIEW.NEXT_SEVEN ? (
          <div className="date-group-sections">
            {nextSevenDayGroups.length > 0 ? (
              nextSevenDayGroups.map((group) => (
                <section
                  className="task-section"
                  aria-labelledby={`date-section-${group.date}`}
                  key={group.date}
                >
                  <h3 id={`date-section-${group.date}`}>
                    {formatDisplayDate(group.date)}
                  </h3>
                  <TaskList
                    tasks={group.tasks}
                    view={currentView}
                    onCompleteTask={completeTask}
                    onDeleteTask={deleteTask}
                    onUpdateTaskDueDate={updateTaskDueDate}
                    onUpdateTaskTitle={updateTaskTitle}
                    lists={lists}
                  />
                </section>
              ))
            ) : (
              <TaskList
                tasks={[]}
                view={currentView}
                emptyMessage="No tasks due in the next 7 days."
                onCompleteTask={completeTask}
                onDeleteTask={deleteTask}
                onUpdateTaskDueDate={updateTaskDueDate}
                onUpdateTaskTitle={updateTaskTitle}
                lists={lists}
              />
            )}
          </div>
        ) : (
          <TaskList
            tasks={visibleTasks}
            view={currentView}
            emptyMessage={
              currentView === VIEW.LIST ? "No tasks in this list yet." : undefined
            }
            onCompleteTask={completeTask}
            onDeleteTask={deleteTask}
            onUpdateTaskDueDate={updateTaskDueDate}
            onUpdateTaskTitle={updateTaskTitle}
            lists={lists}
          />
        )}
      </section>
    </Layout>
  );
}

function getVisibleTasks(currentView, taskGroups) {
  if (currentView === VIEW.LIST) {
    return taskGroups.selectedListTasks;
  }

  if (currentView === VIEW.TODAY) {
    return taskGroups.todayTasks;
  }

  if (currentView === VIEW.COMPLETED) {
    return taskGroups.completedTasks;
  }

  return taskGroups.todoTasks;
}

function getViewTitle(currentView, selectedList) {
  if (currentView === VIEW.LIST) {
    return selectedList?.name || "List";
  }

  if (currentView === VIEW.TODAY) {
    return "Today";
  }

  if (currentView === VIEW.NEXT_SEVEN) {
    return "Next 7 Days";
  }

  if (currentView === VIEW.COMPLETED) {
    return "Completed";
  }

  return "All";
}

function formatDisplayDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  const paddedMonth = String(month).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");

  return `${year}/${paddedMonth}/${paddedDay}`;
}

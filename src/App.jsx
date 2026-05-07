import { useState } from "react";
import { AIPlannerPage } from "./components/AIPlannerPage.jsx";
import { GoalBoard } from "./components/GoalBoard.jsx";
import { Layout } from "./components/Layout.jsx";
import { ModeNav } from "./components/ModeNav.jsx";
import { StatsBar } from "./components/StatsBar.jsx";
import { TaskInput } from "./components/TaskInput.jsx";
import { TaskList } from "./components/TaskList.jsx";
import { useGoals } from "./hooks/useGoals.js";
import { useLists } from "./hooks/useLists.js";
import { useTasks } from "./hooks/useTasks.js";
import { DEFAULT_LIST_ID } from "./utils/listUtils.js";
import { getDateStringFromOffset } from "./utils/taskUtils.js";

const VIEW = {
  TODAY: "today",
  NEXT_SEVEN: "nextSeven",
  ALL: "all",
  COMPLETED: "completed",
  SEARCH: "search",
  LIST: "list"
};

const APP_MODE = {
  TASKS: "tasks",
  GOALS: "goals"
};

const GOALS_PAGE = {
  BOARD: "board",
  AI_PLANNER: "aiPlanner"
};

export default function App() {
  const [currentMode, setCurrentMode] = useState(APP_MODE.TASKS);
  const [currentGoalsPage, setCurrentGoalsPage] = useState(GOALS_PAGE.BOARD);
  const [currentView, setCurrentView] = useState(VIEW.ALL);
  const [selectedListId, setSelectedListId] = useState(null);
  const [selectedGoalId, setSelectedGoalId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { goals, addGoal, completeGoal, deleteGoal } = useGoals();
  const { lists, addList, deleteList } = useLists();
  const defaultList = lists.find((list) => list.id === DEFAULT_LIST_ID) || lists[0];
  const defaultListId = defaultList?.id || DEFAULT_LIST_ID;
  const {
    tasks,
    todayTasks,
    overdueTasks,
    nextSevenDayGroups,
    todoTasks,
    completedTasks,
    taskStats,
    addTask,
    addGoalTask,
    addGoalTasks,
    completeTask,
    deleteTask,
    deleteTasksByGoalId,
    moveTasksToList,
    updateTaskDueDate,
    updateTaskDueTime,
    updateTaskTitle,
    getTasksByListId,
    getTasksByGoalId
  } = useTasks(defaultListId);

  const selectedList = lists.find((list) => list.id === selectedListId);
  const visibleTasks = getVisibleTasks(currentView, {
    todayTasks,
    todoTasks,
    completedTasks,
    selectedListTasks: selectedListId ? getTasksByListId(selectedListId) : []
  });
  const isSearching = Boolean(searchQuery.trim());
  const searchResults = filterTasksBySearch(tasks, searchQuery);
  const viewTitle = getViewTitle(currentView, selectedList);

  function changeView(view) {
    setCurrentView(view);
    setSelectedListId(null);
  }

  function selectList(listId) {
    setCurrentView(VIEW.LIST);
    setSelectedListId(listId);
  }

  function selectGoal(goalId) {
    setSelectedGoalId((currentGoalId) =>
      currentGoalId === goalId ? null : goalId
    );
  }

  function deleteListWithTasks(listId) {
    moveTasksToList(listId, DEFAULT_LIST_ID);
    deleteList(listId);

    if (selectedListId === listId) {
      setCurrentView(VIEW.ALL);
      setSelectedListId(null);
    }
  }

  function deleteGoalAndClose(goalId) {
    deleteTasksByGoalId(goalId);
    deleteGoal(goalId);

    if (selectedGoalId === goalId) {
      setSelectedGoalId(null);
    }
  }

  function importAIPlan(planDraft) {
    if (!planDraft) return null;

    const importedDayCount = planDraft.dailyTasks.length;
    if (importedDayCount === 0) return null;

    const goal = addGoal({
      title: planDraft.request.title,
      description: "",
      category: planDraft.request.goalType,
      startDate: getDateStringFromOffset(0),
      endDate: getDateStringFromOffset(importedDayCount - 1)
    });

    if (!goal) return null;

    const goalTasks = planDraft.dailyTasks.map((dailyTask) => ({
      title: dailyTask.title,
      dueDate: getDateStringFromOffset(dailyTask.dayNumber - 1),
      goalId: goal.id,
      dayIndex: dailyTask.dayNumber
    }));

    addGoalTasks(goalTasks);
    setSelectedGoalId(goal.id);

    return {
      goalTitle: goal.title,
      importedTaskCount: goalTasks.length
    };
  }

  const taskContent = (
    <section className="workspace" aria-labelledby="workspace-title">
      <div className="workspace-header">
        <p className="workspace-label">{viewTitle}</p>
        <h2 id="workspace-title">Tasks</h2>
      </div>

      <StatsBar stats={taskStats} />

      <label className="task-search">
        <span className="task-search-label">Search tasks</span>
        <input
          type="search"
          value={searchQuery}
          placeholder="Search tasks"
          onChange={(event) => setSearchQuery(event.target.value)}
        />
      </label>

      {currentView === VIEW.ALL ? (
        <TaskInput
          lists={lists}
          defaultListId={defaultListId}
          onAddTask={addTask}
        />
      ) : null}

      {isSearching ? (
        <TaskList
          tasks={searchResults}
          view={VIEW.SEARCH}
          emptyMessage="No matching tasks."
          onCompleteTask={completeTask}
          onDeleteTask={deleteTask}
          onUpdateTaskDueDate={updateTaskDueDate}
          onUpdateTaskDueTime={updateTaskDueTime}
          onUpdateTaskTitle={updateTaskTitle}
          lists={lists}
        />
      ) : currentView === VIEW.TODAY ? (
        <div className="today-sections">
          <section className="task-section" aria-labelledby="today-section-title">
            <h3 id="today-section-title">Today</h3>
            <TaskList
              tasks={todayTasks}
              view={currentView}
              emptyMessage={getEmptyStateMessage("today")}
              onCompleteTask={completeTask}
              onDeleteTask={deleteTask}
              onUpdateTaskDueDate={updateTaskDueDate}
              onUpdateTaskDueTime={updateTaskDueTime}
              onUpdateTaskTitle={updateTaskTitle}
              lists={lists}
            />
          </section>

          <section className="task-section task-section-overdue" aria-labelledby="overdue-section-title">
            <h3 id="overdue-section-title">Overdue</h3>
            <TaskList
              tasks={overdueTasks}
              view={currentView}
              emptyMessage={getEmptyStateMessage("overdue")}
              onCompleteTask={completeTask}
              onDeleteTask={deleteTask}
              onUpdateTaskDueDate={updateTaskDueDate}
              onUpdateTaskDueTime={updateTaskDueTime}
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
                  onUpdateTaskDueTime={updateTaskDueTime}
                  onUpdateTaskTitle={updateTaskTitle}
                  lists={lists}
                />
              </section>
            ))
          ) : (
            <TaskList
              tasks={[]}
              view={currentView}
              emptyMessage={getEmptyStateMessage("nextSeven")}
              onCompleteTask={completeTask}
              onDeleteTask={deleteTask}
              onUpdateTaskDueDate={updateTaskDueDate}
              onUpdateTaskDueTime={updateTaskDueTime}
              onUpdateTaskTitle={updateTaskTitle}
              lists={lists}
            />
          )}
        </div>
      ) : (
        <TaskList
          tasks={visibleTasks}
          view={currentView}
          emptyMessage={getEmptyStateMessage(currentView)}
          onCompleteTask={completeTask}
          onDeleteTask={deleteTask}
          onUpdateTaskDueDate={updateTaskDueDate}
          onUpdateTaskDueTime={updateTaskDueTime}
          onUpdateTaskTitle={updateTaskTitle}
          lists={lists}
        />
      )}
    </section>
  );

  return (
    <>
      <ModeNav currentMode={currentMode} onChangeMode={setCurrentMode} />
      {currentMode === APP_MODE.TASKS ? (
        <Layout
          currentView={currentView}
          selectedListId={selectedListId}
          lists={lists}
          onAddList={addList}
          onChangeView={changeView}
          onDeleteList={deleteListWithTasks}
          onSelectList={selectList}
        >
          {taskContent}
        </Layout>
      ) : currentGoalsPage === GOALS_PAGE.AI_PLANNER ? (
        <AIPlannerPage
          onBackToGoals={() => setCurrentGoalsPage(GOALS_PAGE.BOARD)}
          onConfirmImport={importAIPlan}
          onImportSuccess={() => setCurrentGoalsPage(GOALS_PAGE.BOARD)}
        />
      ) : (
        <GoalBoard
          goals={goals}
          selectedGoalId={selectedGoalId}
          onAddGoal={addGoal}
          onCompleteGoal={completeGoal}
          onDeleteGoal={deleteGoalAndClose}
          onOpenAIPlanner={() => setCurrentGoalsPage(GOALS_PAGE.AI_PLANNER)}
          onSelectGoal={selectGoal}
          onAddGoalTask={addGoalTask}
          onCompleteTask={completeTask}
          onDeleteTask={deleteTask}
          onUpdateTaskDueDate={updateTaskDueDate}
          getTasksByGoalId={getTasksByGoalId}
        />
      )}
    </>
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

function getEmptyStateMessage(view) {
  const messages = {
    [VIEW.ALL]: "No open tasks yet. Add one to get started.",
    [VIEW.TODAY]: "No tasks due today.",
    overdue: "No overdue tasks.",
    [VIEW.NEXT_SEVEN]: "No tasks due in the next 7 days.",
    [VIEW.COMPLETED]: "No completed tasks yet.",
    [VIEW.LIST]: "No tasks in this list yet."
  };

  return messages[view] || "No tasks yet.";
}

function filterTasksBySearch(tasks, searchQuery) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  if (!normalizedQuery) {
    return tasks;
  }

  return tasks.filter((task) =>
    task.title.toLowerCase().includes(normalizedQuery)
  );
}

function formatDisplayDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  const paddedMonth = String(month).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");

  return `${year}/${paddedMonth}/${paddedDay}`;
}

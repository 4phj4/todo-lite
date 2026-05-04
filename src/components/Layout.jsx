import { Sidebar } from "./Sidebar.jsx";

export function Layout({
  currentView,
  selectedListId,
  lists,
  onAddList,
  onChangeView,
  onDeleteList,
  onSelectList,
  children
}) {
  return (
    <div className="app-shell">
      <Sidebar
        currentView={currentView}
        selectedListId={selectedListId}
        lists={lists}
        onAddList={onAddList}
        onChangeView={onChangeView}
        onDeleteList={onDeleteList}
        onSelectList={onSelectList}
      />
      <main className="main-panel">{children}</main>
    </div>
  );
}

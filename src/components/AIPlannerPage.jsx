import { AIChatPlanner } from "./AIChatPlanner.jsx";

export function AIPlannerPage({
  onBackToGoals,
  onConfirmImport,
  onImportSuccess
}) {
  return (
    <main className="ai-planner-page" aria-labelledby="ai-planner-title">
      <section className="ai-planner-header">
        <button
          className="ai-planner-back-button"
          type="button"
          onClick={onBackToGoals}
        >
          ← 返回目标页面
        </button>
        <div>
          <p className="workspace-label">AI planning</p>
          <h2 id="ai-planner-title">AI规划</h2>
        </div>
      </section>

      <section className="ai-planner-content">
        <AIChatPlanner
          onConfirmImport={onConfirmImport}
          onImportSuccess={onImportSuccess}
        />
      </section>
    </main>
  );
}

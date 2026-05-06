import { useState } from "react";
import { generateAIPlan } from "../services/aiPlanApi.js";
import { reindexDailyTasks } from "../utils/aiPlanUtils.js";

const GOAL_TYPES = ["Learning", "Health", "Writing", "Project", "Other"];

const initialForm = {
  title: "",
  goalType: "Learning",
  durationDays: "",
  currentLevel: "",
  dailyTime: "",
  constraints: ""
};

export function AIPlanInput({ onConfirmImport }) {
  const [form, setForm] = useState(initialForm);
  const [planDraft, setPlanDraft] = useState(null);
  const [importMessage, setImportMessage] = useState("");
  const [generationError, setGenerationError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImported, setIsImported] = useState(false);

  function updateField(field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    regeneratePreview();
  }

  function cancelPreview() {
    setPlanDraft(null);
    setImportMessage("");
    setIsImported(false);
  }

  async function regeneratePreview() {
    const title = form.title.trim();

    if (!title) return;

    setIsGenerating(true);
    setImportMessage("");
    setIsImported(false);
    setGenerationError("");

    try {
      const generatedPlan = await generateAIPlan({ ...form, title });
      setPlanDraft(generatedPlan);
    } catch (error) {
      setGenerationError(error.message || "Failed to generate AI plan.");
    } finally {
      setIsGenerating(false);
    }
  }

  function updateDailyTaskTitle(dayNumber, title) {
    setPlanDraft((currentDraft) => {
      if (!currentDraft || isImported || isGenerating) return currentDraft;

      return {
        ...currentDraft,
        dailyTasks: currentDraft.dailyTasks.map((task) =>
          task.dayNumber === dayNumber
            ? {
                ...task,
                title
              }
            : task
        )
      };
    });
    setImportMessage("");
  }

  function deleteDailyTask(dayNumber) {
    setPlanDraft((currentDraft) => {
      if (!currentDraft || isImported || isGenerating) return currentDraft;

      return {
        ...currentDraft,
        dailyTasks: reindexDailyTasks(
          currentDraft.dailyTasks.filter((task) => task.dayNumber !== dayNumber)
        )
      };
    });
    setImportMessage("");
  }

  function confirmImportPreview() {
    if (isImported || isGenerating) return;

    if (!planDraft || planDraft.dailyTasks.length === 0) {
      setImportMessage("Import needs at least one daily task.");
      return;
    }

    if (planDraft.dailyTasks.some((task) => !task.title.trim())) {
      setImportMessage("Every daily task needs a title before import.");
      return;
    }

    if (!onConfirmImport) {
      setImportMessage("Import is not available.");
      return;
    }

    const result = onConfirmImport(planDraft);

    if (!result) {
      setImportMessage("Import failed. Please review the plan and try again.");
      return;
    }

    setIsImported(true);
    setImportMessage(
      `Imported ${result.importedTaskCount} tasks into ${result.goalTitle}.`
    );
  }

  return (
    <section className="ai-plan-panel" aria-labelledby="ai-plan-title">
      <div className="ai-plan-header">
        <h3 id="ai-plan-title">AI Plan Input</h3>
        <span>Draft only</span>
      </div>

      <form className="ai-plan-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={form.title}
          placeholder="Goal"
          aria-label="Goal"
          onChange={(event) => updateField("title", event.target.value)}
        />
        <select
          value={form.goalType}
          aria-label="Goal type"
          onChange={(event) => updateField("goalType", event.target.value)}
        >
          {GOAL_TYPES.map((goalType) => (
            <option value={goalType} key={goalType}>
              {goalType}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="1"
          value={form.durationDays}
          placeholder="Days"
          aria-label="Duration days"
          onChange={(event) => updateField("durationDays", event.target.value)}
        />
        <input
          type="text"
          value={form.currentLevel}
          placeholder="Current level"
          aria-label="Current level"
          onChange={(event) => updateField("currentLevel", event.target.value)}
        />
        <input
          type="text"
          value={form.dailyTime}
          placeholder="Daily time"
          aria-label="Daily time"
          onChange={(event) => updateField("dailyTime", event.target.value)}
        />
        <textarea
          value={form.constraints}
          placeholder="Constraints"
          aria-label="Constraints"
          onChange={(event) => updateField("constraints", event.target.value)}
        />
        <button type="submit" disabled={isGenerating}>
          {isGenerating ? "Generating" : "Save request"}
        </button>
      </form>

      {generationError ? (
        <p className="ai-plan-error" role="alert">
          {generationError}
        </p>
      ) : null}

      {planDraft ? (
        <dl className="ai-plan-summary" aria-label="Saved AI plan request">
          <div>
            <dt>Goal</dt>
            <dd>{planDraft.request.title}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{planDraft.request.goalType}</dd>
          </div>
          <div>
            <dt>Days</dt>
            <dd>{planDraft.request.durationDays}</dd>
          </div>
          <div>
            <dt>Level</dt>
            <dd>{planDraft.request.currentLevel}</dd>
          </div>
          <div>
            <dt>Daily time</dt>
            <dd>{planDraft.request.dailyTime}</dd>
          </div>
          <div>
            <dt>Constraints</dt>
            <dd>{planDraft.request.constraints}</dd>
          </div>
        </dl>
      ) : null}

      {planDraft ? (
        <section className="ai-plan-draft" aria-labelledby="ai-plan-preview-title">
          <div className="ai-plan-draft-header">
            <div>
              <h4 id="ai-plan-preview-title">Plan preview</h4>
              <p>Review this plan before importing tasks.</p>
            </div>
            <span>{planDraft.dailyTasks.length} days</span>
          </div>

          <p className="ai-plan-explanation">
            {planDraft.overallExplanation}
          </p>

          {planDraft.healthDisclaimer ? (
            <p className="ai-plan-health-warning">
              {planDraft.healthDisclaimer}
            </p>
          ) : null}

          <div className="ai-plan-draft-grid">
            <section className="ai-plan-draft-section">
              <h5>Weekly focus</h5>
              <ul>
                {planDraft.weeklyFocus.map((week) => (
                  <li key={week.weekNumber}>
                    <strong>{week.title}</strong>
                    <span>{week.focus}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="ai-plan-draft-section">
              <h5>Notes</h5>
              <ul>
                {planDraft.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </section>

            <section className="ai-plan-draft-section">
              <h5>Risk reminders</h5>
              <ul>
                {planDraft.riskReminders.map((reminder) => (
                  <li key={reminder}>{reminder}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="ai-plan-daily-section">
            <div className="ai-plan-daily-header">
              <h5>Daily tasks</h5>
              <button
                className="ai-plan-regenerate-button"
                type="button"
                disabled={isImported || isGenerating}
                onClick={regeneratePreview}
              >
                {isGenerating ? "Generating" : "Regenerate"}
              </button>
            </div>
            <ol className="ai-plan-daily-list">
              {planDraft.dailyTasks.map((task) => (
                <li key={task.dayNumber}>
                  <div className="ai-plan-daily-task-main">
                    <label>
                      <span>Day {task.dayNumber}</span>
                      <input
                        type="text"
                        value={task.title}
                        disabled={isImported || isGenerating}
                        aria-label={`Day ${task.dayNumber} task title`}
                        onChange={(event) =>
                          updateDailyTaskTitle(task.dayNumber, event.target.value)
                        }
                      />
                    </label>
                    <span>{task.completionStandard}</span>
                  </div>
                  <div className="ai-plan-daily-task-actions">
                    <em>{task.estimatedTime}</em>
                    <button
                      className="ai-plan-task-delete-button"
                      type="button"
                      disabled={isImported || isGenerating}
                      aria-label={`Delete day ${task.dayNumber} task`}
                      onClick={() => deleteDailyTask(task.dayNumber)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="ai-plan-preview-actions">
            <button
              className="ai-plan-preview-cancel"
              type="button"
              disabled={isGenerating}
              onClick={cancelPreview}
            >
              Cancel
            </button>
            <button
              className="ai-plan-preview-confirm"
              type="button"
              disabled={
                isImported || isGenerating || planDraft.dailyTasks.length === 0
              }
              onClick={confirmImportPreview}
            >
              {isImported ? "Imported" : "Confirm import"}
            </button>
          </div>

          {importMessage ? (
            <p className="ai-plan-import-message" role="status">
              {importMessage}
            </p>
          ) : null}
        </section>
      ) : null}
    </section>
  );
}

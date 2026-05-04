import { useState } from "react";

const GOAL_TYPES = ["Learning", "Health", "Writing", "Project", "Other"];

const initialForm = {
  title: "",
  goalType: "Learning",
  durationDays: "",
  currentLevel: "",
  dailyTime: "",
  constraints: ""
};

export function AIPlanInput() {
  const [form, setForm] = useState(initialForm);
  const [savedRequest, setSavedRequest] = useState(null);

  function updateField(field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const title = form.title.trim();

    if (!title) return;

    setSavedRequest({
      title,
      goalType: form.goalType,
      durationDays: form.durationDays.trim() || "Not set",
      currentLevel: form.currentLevel.trim() || "Not set",
      dailyTime: form.dailyTime.trim() || "Not set",
      constraints: form.constraints.trim() || "None"
    });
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
        <button type="submit">Save request</button>
      </form>

      {savedRequest ? (
        <dl className="ai-plan-summary" aria-label="Saved AI plan request">
          <div>
            <dt>Goal</dt>
            <dd>{savedRequest.title}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{savedRequest.goalType}</dd>
          </div>
          <div>
            <dt>Days</dt>
            <dd>{savedRequest.durationDays}</dd>
          </div>
          <div>
            <dt>Level</dt>
            <dd>{savedRequest.currentLevel}</dd>
          </div>
          <div>
            <dt>Daily time</dt>
            <dd>{savedRequest.dailyTime}</dd>
          </div>
          <div>
            <dt>Constraints</dt>
            <dd>{savedRequest.constraints}</dd>
          </div>
        </dl>
      ) : null}
    </section>
  );
}

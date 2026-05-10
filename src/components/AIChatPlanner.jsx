import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "../constants/storageKeys.js";
import { generateAIPlan } from "../services/aiPlanApi.js";
import { loadFromStorage, saveToStorage } from "../utils/storage.js";

const PHASE = {
  GREETING: "greeting",
  COLLECTING: "collecting",
  CONFIRMATION: "confirmation",
  GENERATING: "generating",
  PREVIEW: "preview",
  EDITING: "editing"
};

const FIELD_ORDER = ["level", "timePerDay", "durationDays", "constraints"];

const FIELD_OPTIONS = {
  level: [
    "完全小白，刚准备开始",
    "有一点基础，了解过一些概念",
    "以前学过相关知识，想系统推进",
    "其他，我自己补充说明"
  ],
  timePerDay: [
    "15-30分钟，适合轻量推进",
    "30-60分钟，适合稳定学习",
    "1小时以上，可以安排更完整的任务",
    "其他，我自己补充说明"
  ],
  durationDays: [
    "7天",
    "15天",
    "30天",
    "其他，我自己填写天数"
  ],
  constraints: [
    "没有特别限制",
    "希望任务轻一点，容易坚持",
    "有明确限制，我补充说明",
    "其他，我自己补充说明"
  ]
};

const FIELD_LABELS = {
  goal: "目标",
  level: "基础",
  timePerDay: "每日时间",
  durationDays: "计划天数",
  constraints: "限制条件"
};

const INITIAL_MESSAGES = [
  {
    id: "msg_initial_ai",
    role: "ai",
    text: "Hi，今天有什么目标？"
  }
];

const INITIAL_CONVERSATION_STATE = {
  goal: "",
  level: "",
  timePerDay: "",
  durationDays: "",
  constraints: ""
};

export function AIChatPlanner({ onConfirmImport }) {
  const [sessionId, setSessionId] = useState(() => createSessionId());
  const [savedSessions, setSavedSessions] = useState(() =>
    normalizeSavedSessions(
      loadFromStorage(STORAGE_KEYS.AI_CHAT_SESSIONS, [])
    )
  );
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [phase, setPhase] = useState(PHASE.GREETING);
  const [conversationState, setConversationState] = useState(
    INITIAL_CONVERSATION_STATE
  );
  const [pendingCustomField, setPendingCustomField] = useState(null);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [draftMessage, setDraftMessage] = useState("");
  const [planDraft, setPlanDraft] = useState(null);
  const [isImported, setIsImported] = useState(false);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.AI_CHAT_SESSIONS, savedSessions);
  }, [savedSessions]);

  useEffect(() => {
    if (!shouldSaveCurrentSession(conversationState, messages, planDraft)) {
      return;
    }

    const nextSession = buildSessionSnapshot({
      sessionId,
      phase,
      conversationState,
      pendingCustomField,
      messages,
      planDraft,
      isImported
    });

    setSavedSessions((currentSessions) =>
      upsertSession(currentSessions, nextSession)
    );
  }, [
    conversationState,
    isImported,
    messages,
    pendingCustomField,
    phase,
    planDraft,
    sessionId
  ]);

  async function handleSubmit(event) {
    event.preventDefault();

    const text = draftMessage.trim();
    if (!text || phase === PHASE.GENERATING) return;

    const userMessage = createChatMessage("user", text);
    setDraftMessage("");

    if (phase === PHASE.CONFIRMATION) {
      await handleConfirmationInput(text, userMessage);
      return;
    }

    if (phase === PHASE.EDITING && planDraft) {
      await handleEditingInput(text, userMessage);
      return;
    }

    const result = processCollectingInput({
      state: conversationState,
      phase,
      pendingCustomField,
      text
    });

    setConversationState(result.state);
    setPhase(result.phase);
    setPendingCustomField(result.pendingCustomField);
    setMessages((currentMessages) => [
      ...currentMessages,
      userMessage,
      result.aiMessage
    ]);
  }

  async function handleConfirmationInput(text, userMessage) {
    if (isPositiveConfirmation(text)) {
      setMessages((currentMessages) => [
        ...currentMessages,
        userMessage,
        createChatMessage("ai", "好的，我开始生成规划。")
      ]);
      setPhase(PHASE.GENERATING);

      try {
        const generatedPlan = await generateAIPlan(
          buildGeneratePlanForm(conversationState)
        );
        setPlanDraft(generatedPlan);
        setIsImported(false);
        setPhase(PHASE.PREVIEW);
        setMessages((currentMessages) => [
          ...currentMessages,
          createChatMessage("ai", "规划已生成，请查看下方任务预览。")
        ]);
      } catch (error) {
        setPlanDraft(null);
        setPhase(PHASE.CONFIRMATION);
        setMessages((currentMessages) => [
          ...currentMessages,
          createChatMessage(
            "ai",
            getPlanGenerationErrorMessage(error)
          )
        ]);
      }

      return;
    }

    if (isNegativeConfirmation(text)) {
      setPhase(PHASE.EDITING);
      setMessages((currentMessages) => [
        ...currentMessages,
        userMessage,
        createChatMessage(
          "ai",
          "好的，你可以继续补充你的目标、基础、时间或限制条件。"
        )
      ]);
      return;
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      userMessage,
      createChatMessage("ai", "请回复 1/是 开始生成，或 2/否 继续补充。")
    ]);
  }

  async function handleEditingInput(text, userMessage) {
    const nextState = {
      ...conversationState,
      constraints: appendPlanFeedback(conversationState.constraints, text)
    };

    setConversationState(nextState);
    setPhase(PHASE.GENERATING);
    setMessages((currentMessages) => [
      ...currentMessages,
      userMessage,
      createChatMessage("ai", "收到，我会根据这条补充重新调整任务预览。")
    ]);

    try {
      const generatedPlan = await generateAIPlan(buildGeneratePlanForm(nextState));
      setPlanDraft(generatedPlan);
      setIsImported(false);
      setPhase(PHASE.PREVIEW);
      setMessages((currentMessages) => [
        ...currentMessages,
        createChatMessage("ai", "新的任务预览已经生成，请再看一下。")
      ]);
    } catch (error) {
      setPhase(PHASE.EDITING);
      setMessages((currentMessages) => [
        ...currentMessages,
        createChatMessage("ai", getPlanGenerationErrorMessage(error))
      ]);
    }
  }

  function startNewSession() {
    setSessionId(createSessionId());
    setPhase(PHASE.GREETING);
    setConversationState(INITIAL_CONVERSATION_STATE);
    setPendingCustomField(null);
    setMessages(INITIAL_MESSAGES);
    setDraftMessage("");
    setPlanDraft(null);
    setIsImported(false);
    setIsHistoryOpen(false);
  }

  function loadSession(session) {
    setSessionId(session.id);
    setPhase(session.phase || PHASE.GREETING);
    setConversationState({
      ...INITIAL_CONVERSATION_STATE,
      ...session.conversationState
    });
    setPendingCustomField(session.pendingCustomField || null);
    setMessages(
      Array.isArray(session.messages) && session.messages.length > 0
        ? session.messages
        : INITIAL_MESSAGES
    );
    setDraftMessage("");
    setPlanDraft(session.planDraft || null);
    setIsImported(Boolean(session.isImported));
    setIsHistoryOpen(false);
  }

  function deleteSession(sessionIdToDelete) {
    setSavedSessions((currentSessions) =>
      currentSessions.filter((session) => session.id !== sessionIdToDelete)
    );

    if (sessionIdToDelete === sessionId) {
      startNewSession();
    }
  }

  return (
    <section
      className={`ai-chat-shell ${isHistoryOpen ? "ai-chat-shell-open" : ""}`}
      aria-label="AI chat planner"
    >
      <aside className="ai-chat-history" aria-label="AI planning history">
        <div className="ai-chat-history-header">
          <h3>历史对话</h3>
          <button type="button" onClick={() => setIsHistoryOpen(false)}>
            关闭
          </button>
        </div>
        {savedSessions.length > 0 ? (
          <ul className="ai-chat-history-list">
            {savedSessions.map((session) => (
              <li key={session.id}>
                <button
                  className={session.id === sessionId ? "active" : ""}
                  type="button"
                  onClick={() => loadSession(session)}
                >
                  <span>{session.title}</span>
                  <small>
                    {session.isImported ? "已导入 · " : ""}
                    {formatSessionUpdatedAt(session.updatedAt)}
                  </small>
                </button>
                <button
                  className="ai-chat-history-delete"
                  type="button"
                  onClick={() => deleteSession(session.id)}
                >
                  删除
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ai-chat-history-empty">暂无历史对话。</p>
        )}
      </aside>

      <div className="ai-chat-planner">
        <div className="ai-chat-toolbar">
          <button type="button" onClick={() => setIsHistoryOpen(true)}>
            历史
          </button>
          <button type="button" onClick={startNewSession}>
            新建对话
          </button>
        </div>

        <div className="ai-chat-thread">
        {messages.map((message) => (
          <article
            className={`ai-chat-message ai-chat-message-${message.role}`}
            key={message.id}
          >
            <div className="ai-chat-bubble">
              <p>{message.text}</p>
              {message.options?.length > 0 ? (
                <ul className="ai-chat-options">
                  {message.options.map((option, index) => (
                    <li key={option}>{`${index + 1}. ${option}`}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </article>
        ))}

        {(phase === PHASE.PREVIEW ||
          phase === PHASE.EDITING ||
          phase === PHASE.GENERATING) &&
        planDraft ? (
          <PlanPreviewCard
            isEditing={phase === PHASE.EDITING}
            isGenerating={phase === PHASE.GENERATING}
            isImported={isImported}
            planDraft={planDraft}
            onContinueEditing={continueEditing}
            onDeleteTask={deletePreviewTask}
            onImportPlan={importPlan}
            onRenameTask={renamePreviewTask}
          />
        ) : null}
      </div>

      <form className="ai-chat-composer" onSubmit={handleSubmit}>
        <input
          type="text"
          value={draftMessage}
          placeholder={phase === PHASE.GENERATING ? "正在生成规划..." : "输入你的目标或想法"}
          aria-label="输入你的目标或想法"
          disabled={phase === PHASE.GENERATING}
          onChange={(event) => setDraftMessage(event.target.value)}
        />
        <button type="submit" disabled={phase === PHASE.GENERATING}>
          {phase === PHASE.GENERATING ? "生成中" : "发送"}
        </button>
      </form>
      </div>
    </section>
  );

  function continueEditing() {
    if (isImported) return;

    setPhase(PHASE.EDITING);
    setMessages((currentMessages) => [
      ...currentMessages,
      createChatMessage(
        "ai",
        "好的，你可以继续补充你不满意的地方。下一步我会根据补充内容调整规划。"
      )
    ]);
  }

  function deletePreviewTask(dayNumber) {
    if (!planDraft || isImported || phase === PHASE.GENERATING) return;

    setPlanDraft((currentDraft) =>
      removePreviewTaskByDayNumber(currentDraft, dayNumber)
    );
  }

  function renamePreviewTask(dayNumber, title) {
    if (!planDraft || isImported || phase === PHASE.GENERATING) return;

    setPlanDraft((currentDraft) =>
      renamePreviewTaskByDayNumber(currentDraft, dayNumber, title)
    );
  }

  function importPlan() {
    if (!planDraft || isImported) return;

    if (!onConfirmImport) {
      setMessages((currentMessages) => [
        ...currentMessages,
        createChatMessage("ai", "导入功能暂时不可用。")
      ]);
      return;
    }

    const result = onConfirmImport(planDraft);

    if (!result) {
      setMessages((currentMessages) => [
        ...currentMessages,
        createChatMessage("ai", "导入失败，请稍后再试。")
      ]);
      return;
    }

    setIsImported(true);
    setMessages((currentMessages) => [
      ...currentMessages,
      createChatMessage(
        "ai",
        `已导入 ${result.importedTaskCount} 个任务到目标：${result.goalTitle}。`
      )
    ]);
  }
}

function PlanPreviewCard({
  isEditing,
  isGenerating,
  isImported,
  planDraft,
  onContinueEditing,
  onDeleteTask,
  onImportPlan,
  onRenameTask
}) {
  const canImport = !isImported && !isGenerating && planDraft.dailyTasks.length > 0;
  const [editingDayNumber, setEditingDayNumber] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  function startEditingTask(task) {
    if (isImported || isGenerating) return;

    setEditingDayNumber(task.dayNumber);
    setEditingTitle(stripDayPrefix(task.title));
  }

  function cancelEditingTask() {
    setEditingDayNumber(null);
    setEditingTitle("");
  }

  function saveEditingTask() {
    const nextTitle = editingTitle.trim();
    if (!editingDayNumber || !nextTitle) return;

    onRenameTask(editingDayNumber, nextTitle);
    cancelEditingTask();
  }

  function handleTitleInputKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      saveEditingTask();
    }

    if (event.key === "Escape") {
      cancelEditingTask();
    }
  }

  return (
    <article className="ai-chat-message ai-chat-message-ai">
      <div className="ai-chat-plan-preview">
        <div className="ai-chat-plan-header">
          <div>
            <h3>任务预览</h3>
            <p>{planDraft.overallExplanation}</p>
          </div>
          <span>{planDraft.dailyTasks.length} 天</span>
        </div>

        {planDraft.dailyTasks.length > 0 ? (
          <ol className="ai-chat-plan-list">
            {planDraft.dailyTasks.map((task) => (
              <li key={task.dayNumber}>
                <div>
                  {editingDayNumber === task.dayNumber ? (
                    <input
                      className="ai-chat-plan-title-input"
                      type="text"
                      value={editingTitle}
                      aria-label={`编辑 Day ${task.dayNumber} 任务标题`}
                      onChange={(event) => setEditingTitle(event.target.value)}
                      onKeyDown={handleTitleInputKeyDown}
                    />
                  ) : (
                    <strong>
                      Day {task.dayNumber}: {stripDayPrefix(task.title)}
                    </strong>
                  )}
                  <span>{task.completionStandard}</span>
                </div>
                <em>{task.estimatedTime}</em>
                <div className="ai-chat-plan-task-actions">
                  {editingDayNumber === task.dayNumber ? (
                    <>
                      <button
                        type="button"
                        disabled={!editingTitle.trim()}
                        onClick={saveEditingTask}
                      >
                        保存
                      </button>
                      <button type="button" onClick={cancelEditingTask}>
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={isImported || isGenerating}
                        onClick={() => startEditingTask(task)}
                      >
                        编辑
                      </button>
                      <button
                        className="ai-chat-plan-delete-button"
                        type="button"
                        disabled={isImported || isGenerating}
                        onClick={() => onDeleteTask(task.dayNumber)}
                      >
                        删除
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="ai-chat-plan-empty">暂无预览任务。</p>
        )}

        <div className="ai-chat-plan-actions">
          <button
            type="button"
            disabled={isImported || isEditing || isGenerating}
            onClick={onContinueEditing}
          >
            {getEditingButtonText(isEditing, isGenerating)}
          </button>
          <button
            className="ai-chat-plan-import"
            type="button"
            disabled={!canImport}
            onClick={onImportPlan}
          >
            {isImported ? "已导入" : "确认导入"}
          </button>
        </div>
      </div>
    </article>
  );
}

function processCollectingInput({ state, phase, pendingCustomField, text }) {
  if (pendingCustomField) {
    return continueAfterCustomInput(state, pendingCustomField, text);
  }

  if (phase === PHASE.GREETING || !state.goal) {
    const nextState = {
      ...state,
      goal: text
    };

    return buildNextResult(nextState, PHASE.COLLECTING, null);
  }

  const currentField = getCurrentMissingField(state);

  if (!currentField) {
    return {
      state,
      phase,
      pendingCustomField: null,
      aiMessage: createChatMessage(
        "ai",
        "如果还有补充，可以继续告诉我；如果准备好了，可以回复“是”。"
      )
    };
  }

  const selectedOption = readSelectedOption(currentField, text);

  if (selectedOption?.isCustom) {
    return {
      state,
      phase: PHASE.COLLECTING,
      pendingCustomField: currentField,
      aiMessage: createChatMessage(
        "ai",
        `好的，请直接描述你的${FIELD_LABELS[currentField]}实际情况。`
      )
    };
  }

  const nextState = {
    ...state,
    [currentField]: selectedOption?.value || text
  };

  return buildNextResult(nextState, getNextPhase(nextState), null);
}

function continueAfterCustomInput(state, field, text) {
  const nextState = {
    ...state,
    [field]: text
  };

  return buildNextResult(nextState, getNextPhase(nextState), null);
}

function buildNextResult(state, phase, pendingCustomField) {
  const aiMessage = buildAIMessage(state, phase);

  return {
    state,
    phase,
    pendingCustomField,
    aiMessage
  };
}

function getCurrentMissingField(state) {
  return FIELD_ORDER.find((field) => !state[field]);
}

function getNextPhase(state) {
  return getCurrentMissingField(state) ? PHASE.COLLECTING : PHASE.CONFIRMATION;
}

function buildAIMessage(state, phase) {
  const nextPrompt = getNextPrompt(state, phase);

  return createChatMessage("ai", nextPrompt.text, nextPrompt.options);
}

function getNextPrompt(state, phase) {
  if (!state.level) {
    return {
      text: `我先记下：${state.goal}。你现在大概处于什么基础？`,
      options: FIELD_OPTIONS.level
    };
  }

  if (!state.timePerDay) {
    return {
      text: `了解，你的基础是：${state.level}。你每天大概能投入多少时间？`,
      options: FIELD_OPTIONS.timePerDay
    };
  }

  if (!state.durationDays) {
    return {
      text: "你愿意为这个计划投入多少天？",
      options: FIELD_OPTIONS.durationDays
    };
  }

  if (!state.constraints) {
    return {
      text: `好的，计划周期是：${state.durationDays}。有没有其他限制或偏好？`,
      options: FIELD_OPTIONS.constraints
    };
  }

  if (phase === PHASE.CONFIRMATION) {
    return {
      text: buildConfirmationText(state),
      options: ["是，开始生成规划", "否，我还想继续补充"]
    };
  }

  return {
    text: "我会继续根据你的补充完善规划信息。",
    options: []
  };
}

function buildConfirmationText(state) {
  return [
    "我已经了解这些信息：",
    `目标：${state.goal}`,
    `基础：${state.level}`,
    `每日时间：${state.timePerDay}`,
    `计划天数：${state.durationDays}`,
    `限制条件：${state.constraints}`,
    "",
    "要开始生成规划吗？"
  ].join("\n");
}

function readSelectedOption(field, text) {
  const selectedIndex = Number.parseInt(text, 10);

  if (!Number.isInteger(selectedIndex)) {
    return null;
  }

  const options = FIELD_OPTIONS[field];
  const option = options[selectedIndex - 1];

  if (!option) {
    return null;
  }

  return {
    value: option,
    isCustom: selectedIndex === 4
  };
}

function isPositiveConfirmation(text) {
  return ["1", "是", "开始", "yes", "y"].includes(text.toLowerCase());
}

function isNegativeConfirmation(text) {
  return ["2", "否", "不", "no", "n"].includes(text.toLowerCase());
}

function shouldSaveCurrentSession(conversationState, messages, planDraft) {
  return Boolean(
    conversationState.goal ||
      planDraft ||
      messages.some((message) => message.role === "user")
  );
}

function buildSessionSnapshot({
  sessionId,
  phase,
  conversationState,
  pendingCustomField,
  messages,
  planDraft,
  isImported
}) {
  return {
    id: sessionId,
    title: getSessionTitle(conversationState),
    updatedAt: new Date().toISOString(),
    phase,
    conversationState,
    pendingCustomField,
    messages,
    planDraft,
    isImported
  };
}

function upsertSession(sessions, nextSession) {
  return [nextSession, ...sessions.filter((session) => session.id !== nextSession.id)]
    .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt))
    .slice(0, 30);
}

function normalizeSavedSessions(value) {
  if (!Array.isArray(value)) return [];

  return value
    .filter((session) => session && typeof session === "object" && session.id)
    .map((session) => ({
      id: session.id,
      title: session.title || getSessionTitle(session.conversationState || {}),
      updatedAt: session.updatedAt || new Date(0).toISOString(),
      phase: session.phase || PHASE.GREETING,
      conversationState: {
        ...INITIAL_CONVERSATION_STATE,
        ...session.conversationState
      },
      pendingCustomField: session.pendingCustomField || null,
      messages:
        Array.isArray(session.messages) && session.messages.length > 0
          ? session.messages
          : INITIAL_MESSAGES,
      planDraft: session.planDraft || null,
      isImported: Boolean(session.isImported)
    }))
    .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt));
}

function getSessionTitle(conversationState) {
  return conversationState?.goal?.trim() || "未命名目标";
}

function formatSessionUpdatedAt(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${month}/${day} ${hour}:${minute}`;
}

function createSessionId() {
  return `ai_session_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function removePreviewTaskByDayNumber(planDraft, dayNumber) {
  if (!planDraft) return planDraft;

  const dailyTasks = planDraft.dailyTasks
    .filter((task) => task.dayNumber !== dayNumber)
    .map((task, index) => ({
      ...task,
      dayNumber: index + 1,
      title: stripDayPrefix(task.title)
    }));

  return {
    ...planDraft,
    dailyTasks
  };
}

function renamePreviewTaskByDayNumber(planDraft, dayNumber, title) {
  const trimmedTitle = title.trim();
  if (!planDraft || !trimmedTitle) return planDraft;

  return {
    ...planDraft,
    dailyTasks: planDraft.dailyTasks.map((task) =>
      task.dayNumber === dayNumber
        ? {
            ...task,
            title: trimmedTitle
          }
        : task
    )
  };
}

function stripDayPrefix(title) {
  return String(title).replace(/^day\s*\d+\s*[:：.-]?\s*/i, "").trim();
}

function appendPlanFeedback(currentConstraints, feedback) {
  const trimmedFeedback = feedback.trim();
  const trimmedConstraints = currentConstraints.trim();

  if (!trimmedConstraints) {
    return trimmedFeedback;
  }

  return `${trimmedConstraints}；补充调整：${trimmedFeedback}`;
}

function getEditingButtonText(isEditing, isGenerating) {
  if (isGenerating) {
    return "正在调整";
  }

  if (isEditing) {
    return "正在补充";
  }

  return "不满意，继续补充";
}

function getPlanGenerationErrorMessage(error) {
  const message = error?.message || "";

  if (
    message.includes("Failed to generate a valid plan") ||
    message.includes("estimatedTime")
  ) {
    return "这次规划生成失败了，可能是 AI 返回内容不完整。请再试一次。";
  }

  return `生成规划失败：${message || "请稍后再试"}`;
}

function buildGeneratePlanForm(state) {
  return {
    title: state.goal,
    goalType: inferGoalType(state.goal),
    durationDays: normalizeDurationDays(state.durationDays),
    currentLevel: state.level,
    dailyTime: state.timePerDay,
    constraints: state.constraints
  };
}

function normalizeDurationDays(value) {
  const text = String(value).trim();
  const match = text.match(/\d+/);
  const duration = match
    ? Number.parseInt(match[0], 10)
    : readNaturalDurationDays(text);

  if (!Number.isInteger(duration)) {
    return "7";
  }

  return String(Math.min(Math.max(duration, 1), 60));
}

function readNaturalDurationDays(text) {
  if (!text) return null;

  if (text.includes("半个月") || text.includes("两周") || text.includes("2周")) {
    return 14;
  }

  if (text.includes("一周") || text.includes("1周")) {
    return 7;
  }

  if (text.includes("一个月") || text.includes("一月")) {
    return 30;
  }

  return null;
}

function inferGoalType(goal) {
  const normalizedGoal = goal.toLowerCase();

  if (
    normalizedGoal.includes("减肥") ||
    normalizedGoal.includes("运动") ||
    normalizedGoal.includes("健康")
  ) {
    return "Health";
  }

  if (
    normalizedGoal.includes("写作") ||
    normalizedGoal.includes("文章") ||
    normalizedGoal.includes("公众号")
  ) {
    return "Writing";
  }

  if (
    normalizedGoal.includes("项目") ||
    normalizedGoal.includes("app") ||
    normalizedGoal.includes("开发")
  ) {
    return "Project";
  }

  return "Learning";
}

function createChatMessage(role, text, options = []) {
  return {
    id: createMessageId(role),
    role,
    text,
    options
  };
}

function createMessageId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

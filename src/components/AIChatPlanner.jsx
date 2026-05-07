import { useState } from "react";

const PHASE = {
  GREETING: "greeting",
  COLLECTING: "collecting",
  CONFIRMATION: "confirmation",
  GENERATING: "generating",
  PREVIEW: "preview",
  EDITING: "editing"
};

const FIELD_ORDER = ["level", "timePerDay", "constraints"];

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
  constraints: ""
};

export function AIChatPlanner() {
  const [phase, setPhase] = useState(PHASE.GREETING);
  const [conversationState, setConversationState] = useState(
    INITIAL_CONVERSATION_STATE
  );
  const [pendingCustomField, setPendingCustomField] = useState(null);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [draftMessage, setDraftMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const text = draftMessage.trim();
    if (!text) return;

    const userMessage = createChatMessage("user", text);
    const result = processUserInput({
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
    setDraftMessage("");
  }

  return (
    <section className="ai-chat-planner" aria-label="AI chat planner">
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
      </div>

      <form className="ai-chat-composer" onSubmit={handleSubmit}>
        <input
          type="text"
          value={draftMessage}
          placeholder="输入你的目标或想法"
          aria-label="输入你的目标或想法"
          onChange={(event) => setDraftMessage(event.target.value)}
        />
        <button type="submit">发送</button>
      </form>
    </section>
  );
}

function processUserInput({ state, phase, pendingCustomField, text }) {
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

  if (!state.constraints) {
    return {
      text: `好的，每天时间是：${state.timePerDay}。有没有其他限制或偏好？`,
      options: FIELD_OPTIONS.constraints
    };
  }

  if (phase === PHASE.CONFIRMATION) {
    return {
      text: buildConfirmationText(state),
      options: [
        "是，开始生成规划",
        "否，我还想继续补充"
      ]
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

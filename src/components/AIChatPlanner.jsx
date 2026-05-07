import { useState } from "react";

const PHASE = {
  GREETING: "greeting",
  COLLECTING: "collecting",
  CONFIRMATION: "confirmation",
  GENERATING: "generating",
  PREVIEW: "preview",
  EDITING: "editing"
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
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [draftMessage, setDraftMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const text = draftMessage.trim();
    if (!text) return;

    const userMessage = {
      id: createMessageId("user"),
      role: "user",
      text
    };
    const nextState = collectConversationState(
      conversationState,
      phase,
      text
    );
    const nextPhase = getNextPhase(nextState);
    const aiMessage = buildAIMessage(nextState, nextPhase);

    setConversationState(nextState);
    setPhase(nextPhase);
    setMessages((currentMessages) => [
      ...currentMessages,
      userMessage,
      aiMessage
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
                  {message.options.map((option) => (
                    <li key={option}>{option}</li>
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

function collectConversationState(currentState, phase, userText) {
  if (phase === PHASE.GREETING || !currentState.goal) {
    return {
      ...currentState,
      goal: userText
    };
  }

  if (!currentState.level) {
    return {
      ...currentState,
      level: userText
    };
  }

  if (!currentState.timePerDay) {
    return {
      ...currentState,
      timePerDay: userText
    };
  }

  if (!currentState.constraints) {
    return {
      ...currentState,
      constraints: userText
    };
  }

  return currentState;
}

function getNextPhase(state) {
  if (!state.goal || !state.level || !state.timePerDay || !state.constraints) {
    return PHASE.COLLECTING;
  }

  return PHASE.CONFIRMATION;
}

function buildAIMessage(state, phase) {
  const nextQuestion = getNextQuestion(state, phase);

  return {
    id: createMessageId("ai"),
    role: "ai",
    text: nextQuestion.text,
    options: nextQuestion.options
  };
}

function getNextQuestion(state, phase) {
  if (!state.level) {
    return {
      text: `我先记下：${state.goal}。你现在大概处于什么基础？`,
      options: [
        "1. 完全小白，刚准备开始",
        "2. 有一点基础，了解过一些概念",
        "3. 以前学过相关知识，想系统推进"
      ]
    };
  }

  if (!state.timePerDay) {
    return {
      text: "你每天大概能投入多少时间？",
      options: [
        "1. 15-30分钟，适合轻量推进",
        "2. 30-60分钟，适合稳定学习",
        "3. 1小时以上，可以安排更完整的任务"
      ]
    };
  }

  if (!state.constraints) {
    return {
      text: "有没有其他限制或偏好？比如不要太难、只在晚上做、希望更适合新手。",
      options: [
        "1. 没有特别限制",
        "2. 希望任务轻一点，容易坚持",
        "3. 有明确限制，我补充说明"
      ]
    };
  }

  if (phase === PHASE.CONFIRMATION) {
    return {
      text: "我已经了解了你的目标、基础、每日时间和限制条件。要开始生成规划吗？",
      options: [
        "1. 是，开始生成规划",
        "2. 否，我还想继续补充"
      ]
    };
  }

  return {
    text: "我会继续根据你的补充完善规划信息。",
    options: []
  };
}

function createMessageId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

import { useState } from "react";

const INITIAL_MESSAGES = [
  {
    id: "msg_initial_ai",
    role: "ai",
    text: "Hi，今天有什么目标？"
  }
];

export function AIChatPlanner() {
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
    const aiMessage = {
      id: createMessageId("ai"),
      role: "ai",
      text: "我先记下这个目标。下一步我会通过几个问题了解你的基础、每天可投入时间和限制条件。"
    };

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

function createMessageId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

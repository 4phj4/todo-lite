const MAX_GOAL_LENGTH = 160;
const MAX_SUMMARY_LENGTH = 1200;
const MAX_MESSAGE_TEXT_LENGTH = 1200;
const MAX_MESSAGES = 30;
const MAX_COLLECTED_INFO = 30;

const MESSAGE_ROLES = ["user", "ai"];

export function validateChatNextRequest(input) {
  if (!input || typeof input !== "object") {
    return invalid("Request body must be an object.");
  }

  const goal = normalizeText(input.goal);
  const summary = normalizeText(input.summary);
  const messages = normalizeMessages(input.messages);
  const collectedInfo = normalizeCollectedInfo(input.collectedInfo);
  const turnCount = Number.parseInt(input.turnCount, 10);

  if (goal.length > MAX_GOAL_LENGTH) {
    return invalid(`goal must be ${MAX_GOAL_LENGTH} characters or fewer.`);
  }

  if (summary.length > MAX_SUMMARY_LENGTH) {
    return invalid(`summary must be ${MAX_SUMMARY_LENGTH} characters or fewer.`);
  }

  if (!messages.ok) {
    return invalid(messages.error);
  }

  if (!collectedInfo.ok) {
    return invalid(collectedInfo.error);
  }

  return {
    ok: true,
    value: {
      goal,
      summary,
      messages: messages.value,
      collectedInfo: collectedInfo.value,
      turnCount: Number.isInteger(turnCount) && turnCount >= 0 ? turnCount : 0
    }
  };
}

function normalizeMessages(value) {
  if (!Array.isArray(value)) {
    return { ok: true, value: [] };
  }

  const messages = value.slice(-MAX_MESSAGES).map((message) => ({
    role: normalizeText(message?.role),
    text: normalizeText(message?.text)
  }));

  const invalidMessage = messages.find(
    (message) =>
      !MESSAGE_ROLES.includes(message.role) ||
      !message.text ||
      message.text.length > MAX_MESSAGE_TEXT_LENGTH
  );

  if (invalidMessage) {
    return {
      ok: false,
      error:
        "messages must contain role user/ai and non-empty text within the length limit."
    };
  }

  return {
    ok: true,
    value: messages
  };
}

function normalizeCollectedInfo(value) {
  if (!Array.isArray(value)) {
    return { ok: true, value: [] };
  }

  const collectedInfo = value.slice(-MAX_COLLECTED_INFO).map((item) => ({
    key: normalizeText(item?.key),
    label: normalizeText(item?.label),
    value: normalizeText(item?.value)
  }));

  const invalidItem = collectedInfo.find(
    (item) => !item.key || !item.label || !item.value
  );

  if (invalidItem) {
    return {
      ok: false,
      error: "collectedInfo items must include key, label, and value."
    };
  }

  return {
    ok: true,
    value: collectedInfo
  };
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function invalid(error) {
  return {
    ok: false,
    error
  };
}

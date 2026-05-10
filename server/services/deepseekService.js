import { env } from "../config/env.js";
import {
  buildChatNextUserPrompt,
  CHAT_SYSTEM_PROMPT
} from "../prompts/chatPrompt.js";
import {
  buildPlanUserPrompt,
  PLAN_SYSTEM_PROMPT
} from "../prompts/planPrompt.js";
import { parseChatNextJson, parsePlanJson } from "../utils/jsonParser.js";

const HEALTH_KEYWORDS = [
  "health",
  "fitness",
  "weight",
  "diet",
  "exercise",
  "fat",
  "lose",
  "减肥",
  "健康",
  "饮食",
  "运动",
  "体重"
];

export async function generatePlan(input) {
  if (!env.deepseekApiKey) {
    throw serviceError(
      "DEEPSEEK_API_KEY is not configured on the server.",
      503
    );
  }

  const isHealthPlan = isHealthGoal(input);
  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const content = await callDeepSeekJson(
        [
          {
            role: "system",
            content: PLAN_SYSTEM_PROMPT
          },
          {
            role: "user",
            content: buildPlanUserPrompt(input)
          }
        ],
        attempt,
        0.3
      );
      return parsePlanJson(content, input, isHealthPlan);
    } catch (error) {
      lastError = error;
    }
  }

  throw serviceError(
    `Failed to generate a valid plan: ${lastError?.message || "unknown error"}`,
    502
  );
}

export async function generateChatNext(input) {
  if (!env.deepseekApiKey) {
    throw serviceError(
      "DEEPSEEK_API_KEY is not configured on the server.",
      503
    );
  }

  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const content = await callDeepSeekJson(
        [
          {
            role: "system",
            content: CHAT_SYSTEM_PROMPT
          },
          {
            role: "user",
            content: buildChatNextUserPrompt(input)
          }
        ],
        attempt,
        0.7
      );
      return parseChatNextJson(content);
    } catch (error) {
      lastError = error;
    }
  }

  throw serviceError(
    `Failed to generate a valid chat reply: ${lastError?.message || "unknown error"}`,
    502
  );
}

async function callDeepSeekJson(messages, attempt, firstAttemptTemperature) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.deepseekTimeoutMs);

  try {
    const response = await fetch(buildChatCompletionsUrl(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.deepseekApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: env.deepseekModel,
        messages,
        response_format: {
          type: "json_object"
        },
        temperature: attempt === 1 ? firstAttemptTemperature : 0.1
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DeepSeek API returned ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;

    if (typeof content !== "string" || !content.trim()) {
      throw new Error("DeepSeek response did not include message content.");
    }

    return content;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("DeepSeek API request timed out.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function buildChatCompletionsUrl() {
  return `${env.deepseekBaseUrl.replace(/\/$/, "")}/chat/completions`;
}

function isHealthGoal(input) {
  const text = `${input.goalType} ${input.goal} ${input.constraints}`.toLowerCase();

  return HEALTH_KEYWORDS.some((keyword) => text.includes(keyword.toLowerCase()));
}

function serviceError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

import { env } from "../config/env.js";
import {
  buildChatNextUserPrompt,
  CHAT_SYSTEM_PROMPT
} from "../prompts/chatPrompt.js";
import {
  buildDailyTasksChunkUserPrompt,
  buildPlanUserPrompt,
  DAILY_TASKS_CHUNK_SYSTEM_PROMPT,
  PLAN_SYSTEM_PROMPT
} from "../prompts/planPrompt.js";
import {
  parseChatNextJson,
  parseDailyTasksChunkJson,
  parsePlanJson
} from "../utils/jsonParser.js";

const HEALTH_DISCLAIMER =
  "本计划仅作一般习惯规划参考，不构成医疗、营养或健康诊断建议。如有疾病、特殊身体情况或明显不适，请咨询专业医生或营养师。";

const DAILY_TASK_CHUNK_SIZE = 15;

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
        0.3,
        8192
      );
      return parsePlanJson(content, input, isHealthPlan);
    } catch (error) {
      lastError = error;
    }
  }

  try {
    return await generatePlanInChunks(input, isHealthPlan);
  } catch (fallbackError) {
    throw serviceError(
      `Failed to generate a valid plan: ${
        fallbackError?.message || lastError?.message || "unknown error"
      }`,
      502
    );
  }
}

async function generatePlanInChunks(input, isHealthPlan) {
  const dailyTasks = [];

  for (let startDay = 1; startDay <= input.duration; startDay += DAILY_TASK_CHUNK_SIZE) {
    const endDay = Math.min(
      startDay + DAILY_TASK_CHUNK_SIZE - 1,
      input.duration
    );
    const chunkTasks = await generateDailyTaskChunk(input, startDay, endDay);
    dailyTasks.push(...chunkTasks);
  }

  return {
    request: {
      title: input.goal,
      goalType: input.goalType,
      durationDays: input.duration,
      currentLevel: input.level,
      dailyTime: input.timePerDay,
      constraints: input.constraints || "None"
    },
    overallExplanation: `已根据你的目标和聊天信息，拆解为 ${input.duration} 天的渐进任务。`,
    weeklyFocus: buildFallbackWeeklyFocus(input.duration),
    dailyTasks,
    notes: [
      "每天优先完成一个核心任务，保持节奏比一次做很多更重要。",
      "如果当天时间不足，可以先完成最低标准，第二天继续推进。"
    ],
    riskReminders: isHealthPlan
      ? [
          "避免极端节食、快速减重承诺或明显超出身体承受范围的安排。",
          "如有疾病、明显不适或特殊身体情况，请先咨询专业人士。"
        ]
      : [
          "如果任务明显超出当天可投入时间，可以适当降低完成标准。",
          "连续多天无法完成时，优先调整节奏而不是放弃目标。"
        ],
    healthDisclaimer: isHealthPlan ? HEALTH_DISCLAIMER : null
  };
}

async function generateDailyTaskChunk(input, startDay, endDay) {
  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const content = await callDeepSeekJson(
        [
          {
            role: "system",
            content: DAILY_TASKS_CHUNK_SYSTEM_PROMPT
          },
          {
            role: "user",
            content: buildDailyTasksChunkUserPrompt(input, startDay, endDay)
          }
        ],
        attempt,
        0.25,
        4096
      );

      return parseDailyTasksChunkJson(content, startDay, endDay);
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(
    `Failed to generate daily tasks for days ${startDay}-${endDay}: ${
      lastError?.message || "unknown error"
    }`
  );
}

function buildFallbackWeeklyFocus(duration) {
  const weeklyFocus = [];

  for (let startDay = 1, weekNumber = 1; startDay <= duration; startDay += 7, weekNumber += 1) {
    const endDay = Math.min(startDay + 6, duration);

    weeklyFocus.push({
      weekNumber,
      title: `Week ${weekNumber}: Days ${startDay}-${endDay}`,
      focus:
        weekNumber === 1
          ? "建立基础节奏，完成入门任务。"
          : "在前一阶段基础上继续推进，并保持稳定执行。"
    });
  }

  return weeklyFocus;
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
        0.7,
        1600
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

async function callDeepSeekJson(
  messages,
  attempt,
  firstAttemptTemperature,
  maxTokens
) {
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
        temperature: attempt === 1 ? firstAttemptTemperature : 0.1,
        max_tokens: maxTokens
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

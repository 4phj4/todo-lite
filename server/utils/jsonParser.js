const HEALTH_DISCLAIMER =
  "本计划仅作一般习惯规划参考，不构成医疗、营养或健康诊断建议。如有疾病、特殊身体情况或明显不适，请咨询专业医生或营养师。";

export function parsePlanJson(rawContent, input, isHealthPlan) {
  const parsed = JSON.parse(extractJsonText(rawContent));
  return normalizeAndValidatePlan(parsed, input, isHealthPlan);
}

export function parseDailyTasksChunkJson(rawContent, startDay, endDay) {
  const parsed = JSON.parse(extractJsonText(rawContent));

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Daily task chunk must be a JSON object.");
  }

  return normalizeDailyTasksRange(parsed.dailyTasks, startDay, endDay);
}

export function parseChatNextJson(rawContent) {
  const parsed = JSON.parse(extractJsonText(rawContent));
  return normalizeChatNext(parsed);
}

export function normalizeAndValidatePlan(plan, input, isHealthPlan) {
  if (!plan || typeof plan !== "object" || Array.isArray(plan)) {
    throw new Error("AI plan must be a JSON object.");
  }

  const weeklyFocus = normalizeWeeklyFocus(plan.weeklyFocus);
  const dailyTasks = normalizeDailyTasks(plan.dailyTasks, input.duration);
  const notes = normalizeStringList(plan.notes, "notes", 2);
  const riskReminders = normalizeStringList(
    plan.riskReminders,
    "riskReminders",
    2
  );

  return {
    request: {
      title: input.goal,
      goalType: input.goalType,
      durationDays: input.duration,
      currentLevel: input.level,
      dailyTime: input.timePerDay,
      constraints: input.constraints || "None"
    },
    overallExplanation: requireString(
      plan.overallExplanation,
      "overallExplanation"
    ),
    weeklyFocus,
    dailyTasks,
    notes,
    riskReminders: isHealthPlan
      ? ensureHealthRiskReminder(riskReminders)
      : riskReminders,
    healthDisclaimer: isHealthPlan ? HEALTH_DISCLAIMER : null
  };
}

function normalizeChatNext(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("AI chat response must be a JSON object.");
  }

  return {
    reply: requireString(value.reply, "reply"),
    options: normalizeOptionalStringList(value.options, "options", 4),
    collectedInfo: normalizeCollectedInfo(value.collectedInfo),
    summary: requireString(value.summary, "summary"),
    missingInfo: normalizeOptionalStringList(
      value.missingInfo,
      "missingInfo",
      12
    ),
    isReadyToPlan: Boolean(value.isReadyToPlan)
  };
}

function normalizeCollectedInfo(value) {
  if (!Array.isArray(value)) {
    throw new Error("collectedInfo must be an array.");
  }

  return value.map((item, index) => ({
    key: requireString(item?.key, `collectedInfo[${index}].key`),
    label: requireString(item?.label, `collectedInfo[${index}].label`),
    value: requireString(item?.value, `collectedInfo[${index}].value`)
  }));
}

function normalizeOptionalStringList(value, fieldName, maxLength) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .slice(0, maxLength)
    .map((item, index) => requireString(item, `${fieldName}[${index}]`));
}

function extractJsonText(rawContent) {
  if (typeof rawContent !== "string" || !rawContent.trim()) {
    throw new Error("AI response content is empty.");
  }

  const trimmedContent = rawContent.trim();
  const fencedMatch = trimmedContent.match(/```(?:json)?\s*([\s\S]*?)```/i);

  if (fencedMatch) {
    return fencedMatch[1].trim();
  }

  return trimmedContent;
}

function normalizeWeeklyFocus(value) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("weeklyFocus must be a non-empty array.");
  }

  return value.map((week, index) => ({
    weekNumber: readPositiveInteger(week.weekNumber, `weeklyFocus[${index}].weekNumber`),
    title: requireString(week.title, `weeklyFocus[${index}].title`),
    focus: requireString(week.focus, `weeklyFocus[${index}].focus`)
  }));
}

function normalizeDailyTasks(value, duration) {
  if (!Array.isArray(value) || value.length !== duration) {
    throw new Error("dailyTasks length must equal duration.");
  }

  return value.map((task, index) => {
    const dayNumber = readPositiveInteger(
      task.dayNumber,
      `dailyTasks[${index}].dayNumber`
    );

    if (dayNumber !== index + 1) {
      throw new Error("dailyTasks dayNumber must be continuous.");
    }

    const estimatedTime = requireString(
      task.estimatedTime,
      `dailyTasks[${index}].estimatedTime`
    );

    return {
      dayNumber,
      title: requireString(task.title, `dailyTasks[${index}].title`),
      estimatedTime,
      completionStandard: requireString(
        task.completionStandard,
        `dailyTasks[${index}].completionStandard`
      )
    };
  });
}

function normalizeDailyTasksRange(value, startDay, endDay) {
  const expectedLength = endDay - startDay + 1;

  if (!Array.isArray(value) || value.length !== expectedLength) {
    throw new Error("dailyTasks chunk length must equal requested range.");
  }

  return value.map((task, index) => {
    const dayNumber = readPositiveInteger(
      task.dayNumber,
      `dailyTasks[${index}].dayNumber`
    );

    if (dayNumber !== startDay + index) {
      throw new Error("dailyTasks chunk dayNumber must match requested range.");
    }

    return {
      dayNumber,
      title: requireString(task.title, `dailyTasks[${index}].title`),
      estimatedTime: requireString(
        task.estimatedTime,
        `dailyTasks[${index}].estimatedTime`
      ),
      completionStandard: requireString(
        task.completionStandard,
        `dailyTasks[${index}].completionStandard`
      )
    };
  });
}

function normalizeStringList(value, fieldName, minLength) {
  if (!Array.isArray(value)) {
    throw new Error(`${fieldName} must be an array.`);
  }

  const list = value.map((item, index) =>
    requireString(item, `${fieldName}[${index}]`)
  );

  if (list.length < minLength) {
    throw new Error(`${fieldName} must contain at least ${minLength} items.`);
  }

  return list;
}

function ensureHealthRiskReminder(riskReminders) {
  const healthRiskText =
    "Avoid extreme dieting, rapid weight-loss promises, or replacing professional advice.";

  if (riskReminders.some((reminder) => reminder.includes("extreme dieting"))) {
    return riskReminders;
  }

  return [...riskReminders, healthRiskText];
}

function readPositiveInteger(value, fieldName) {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${fieldName} must be a positive integer.`);
  }

  return value;
}

function requireString(value, fieldName) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${fieldName} must be a non-empty string.`);
  }

  return value.trim();
}

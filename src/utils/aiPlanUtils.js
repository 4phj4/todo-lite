const DEFAULT_DURATION_DAYS = 7;
const MAX_DRAFT_DAYS = 60;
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

export function generateStructuredPlanDraft(form) {
  const request = normalizePlanRequest(form);
  const isHealthPlan = isHealthGoal(request);
  const weekCount = Math.ceil(request.durationDays / 7);

  return {
    request,
    overallExplanation: buildOverallExplanation(request),
    weeklyFocus: Array.from({ length: weekCount }, (_, index) =>
      buildWeeklyFocus(index + 1, request)
    ),
    dailyTasks: Array.from({ length: request.durationDays }, (_, index) =>
      buildDailyTask(index + 1, request)
    ),
    notes: buildNotes(request),
    riskReminders: buildRiskReminders(request, isHealthPlan),
    healthDisclaimer: isHealthPlan
      ? "本计划仅作一般习惯规划参考，不构成医疗、营养或健康诊断建议。如有疾病、特殊身体情况或明显不适，请咨询专业医生或营养师。"
      : null
  };
}

export function reindexDailyTasks(dailyTasks) {
  if (!Array.isArray(dailyTasks)) return [];

  return dailyTasks.map((task, index) => {
    const dayNumber = index + 1;

    return {
      ...task,
      dayNumber,
      title: updateGeneratedDayTitle(task.title, dayNumber)
    };
  });
}

function normalizePlanRequest(form) {
  return {
    title: form.title.trim(),
    goalType: form.goalType,
    durationDays: parseDurationDays(form.durationDays),
    currentLevel: form.currentLevel.trim() || "Not set",
    dailyTime: form.dailyTime.trim() || "30 minutes",
    constraints: form.constraints.trim() || "None"
  };
}

function parseDurationDays(value) {
  const parsedValue = Number.parseInt(value, 10);

  if (!Number.isFinite(parsedValue) || parsedValue < 1) {
    return DEFAULT_DURATION_DAYS;
  }

  return Math.min(parsedValue, MAX_DRAFT_DAYS);
}

function buildOverallExplanation(request) {
  return `${request.title} will be broken into ${request.durationDays} daily actions. The draft starts from the current level: ${request.currentLevel}.`;
}

function buildWeeklyFocus(weekNumber, request) {
  const startDay = (weekNumber - 1) * 7 + 1;
  const endDay = Math.min(weekNumber * 7, request.durationDays);

  return {
    weekNumber,
    title: `Week ${weekNumber}: Days ${startDay}-${endDay}`,
    focus: getWeeklyFocusText(weekNumber, request.goalType)
  };
}

function getWeeklyFocusText(weekNumber, goalType) {
  if (weekNumber === 1) {
    return `Build a stable starting rhythm for this ${goalType.toLowerCase()} goal.`;
  }

  if (weekNumber === 2) {
    return "Increase consistency and make the daily action easier to repeat.";
  }

  if (weekNumber === 3) {
    return "Review progress, reduce friction, and keep the plan realistic.";
  }

  return "Maintain the routine and prepare a simple continuation plan.";
}

function buildDailyTask(dayNumber, request) {
  return {
    dayNumber,
    title: `Day ${dayNumber}: Work on ${request.title}`,
    estimatedTime: request.dailyTime,
    completionStandard: `Finish one visible action for ${request.title} and record what was completed.`
  };
}

function buildNotes(request) {
  return [
    `Daily time budget: ${request.dailyTime}.`,
    `Constraints to respect: ${request.constraints}.`,
    "This is a draft plan and will need user review before importing tasks."
  ];
}

function buildRiskReminders(request, isHealthPlan) {
  const reminders = [
    "Do not import this plan before checking each daily task.",
    "If the workload feels too high, reduce task size before continuing.",
    "Keep tasks specific enough to finish in one session."
  ];

  if (isHealthPlan) {
    reminders.push(
      "Avoid extreme dieting, rapid weight-loss promises, or replacing professional advice."
    );
  }

  return reminders;
}

function isHealthGoal(request) {
  const text = `${request.goalType} ${request.title} ${request.constraints}`.toLowerCase();

  return HEALTH_KEYWORDS.some((keyword) => text.includes(keyword.toLowerCase()));
}

function updateGeneratedDayTitle(title, dayNumber) {
  if (typeof title !== "string") {
    return `Day ${dayNumber}: Task`;
  }

  if (!title.trim()) {
    return "";
  }

  return title.replace(/^Day \d+:/, `Day ${dayNumber}:`);
}

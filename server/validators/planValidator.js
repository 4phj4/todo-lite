const MAX_GOAL_LENGTH = 100;
const MAX_LEVEL_LENGTH = 160;
const MAX_TIME_LENGTH = 40;
const MAX_CONSTRAINTS_LENGTH = 200;
const MAX_DURATION = 60;
const GOAL_TYPES = ["Learning", "Health", "Writing", "Project", "Other"];

export function validatePlanRequest(input) {
  if (!input || typeof input !== "object") {
    return invalid("Request body must be an object.");
  }

  const goal = normalizeText(input.goal);
  const goalType = normalizeText(input.goalType || "Other");
  const level = normalizeText(input.level);
  const timePerDay = normalizeText(input.timePerDay);
  const constraints = normalizeText(input.constraints);
  const duration = Number.parseInt(input.duration, 10);

  if (!goal) {
    return invalid("goal is required.");
  }

  if (goal.length > MAX_GOAL_LENGTH) {
    return invalid(`goal must be ${MAX_GOAL_LENGTH} characters or fewer.`);
  }

  if (!Number.isInteger(duration) || duration < 1 || duration > MAX_DURATION) {
    return invalid(`duration must be an integer from 1 to ${MAX_DURATION}.`);
  }

  if (!level || level.length > MAX_LEVEL_LENGTH) {
    return invalid(`level is required and must be ${MAX_LEVEL_LENGTH} characters or fewer.`);
  }

  if (!timePerDay || timePerDay.length > MAX_TIME_LENGTH) {
    return invalid(`timePerDay is required and must be ${MAX_TIME_LENGTH} characters or fewer.`);
  }

  if (constraints.length > MAX_CONSTRAINTS_LENGTH) {
    return invalid(`constraints must be ${MAX_CONSTRAINTS_LENGTH} characters or fewer.`);
  }

  return {
    ok: true,
    value: {
      goal,
      goalType: GOAL_TYPES.includes(goalType) ? goalType : "Other",
      duration,
      level,
      timePerDay,
      constraints
    }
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

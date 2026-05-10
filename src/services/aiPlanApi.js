const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL || "http://localhost:3001";

export async function generateAIPlan(form) {
  const response = await fetch(`${API_BASE_URL}/api/ai/generate-plan`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      goal: form.title.trim(),
      goalType: form.goalType,
      duration: form.durationDays,
      level: form.currentLevel.trim(),
      timePerDay: form.dailyTime.trim(),
      constraints: form.constraints.trim()
    })
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || "Failed to generate AI plan.");
  }

  return data;
}

export async function generateChatNext(context) {
  const response = await fetch(`${API_BASE_URL}/api/ai/chat-next`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      goal: context.goal || "",
      messages: context.messages || [],
      collectedInfo: context.collectedInfo || [],
      summary: context.summary || "",
      turnCount: context.turnCount || 0
    })
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || "Failed to generate AI chat reply.");
  }

  return data;
}

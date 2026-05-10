import { Router } from "express";
import { generateChatNext, generatePlan } from "../services/deepseekService.js";
import { validateChatNextRequest } from "../validators/chatValidator.js";
import { validatePlanRequest } from "../validators/planValidator.js";

export const aiRouter = Router();

aiRouter.post("/generate-plan", async (request, response) => {
  const validation = validatePlanRequest(request.body);

  if (!validation.ok) {
    return response.status(400).json({
      error: validation.error
    });
  }

  try {
    const plan = await generatePlan(validation.value);

    return response.json(plan);
  } catch (error) {
    return response.status(error.status || 502).json({
      error: error.message || "Failed to generate AI plan."
    });
  }
});

aiRouter.post("/chat-next", async (request, response) => {
  const validation = validateChatNextRequest(request.body);

  if (!validation.ok) {
    return response.status(400).json({
      error: validation.error
    });
  }

  try {
    const chatNext = await generateChatNext(validation.value);

    return response.json(chatNext);
  } catch (error) {
    return response.status(error.status || 502).json({
      error: error.message || "Failed to generate AI chat reply."
    });
  }
});

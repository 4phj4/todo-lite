import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number.parseInt(process.env.PORT || "3001", 10),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  deepseekApiKey: process.env.DEEPSEEK_API_KEY || "",
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
  deepseekModel: process.env.DEEPSEEK_MODEL || "deepseek-chat",
  deepseekTimeoutMs: Number.parseInt(
    process.env.DEEPSEEK_TIMEOUT_MS || "30000",
    10
  )
};

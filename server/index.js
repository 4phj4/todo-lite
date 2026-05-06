import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { aiRouter } from "./routes/ai.js";

const app = express();

app.use(
  cors({
    origin: env.clientOrigin
  })
);
app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.use("/api/ai", aiRouter);

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({
    error: "Internal server error"
  });
});

app.listen(env.port, () => {
  console.log(`Todo Lite API listening on http://localhost:${env.port}`);
});

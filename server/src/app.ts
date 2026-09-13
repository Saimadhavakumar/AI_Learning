import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import trackRoutes from "./routes/track.routes";
import taskRoutes from "./routes/task.routes";
import aiRoutes from "./routes/ai.routes";
import practiceRoutes from "./routes/practice.routes";
import submissionRoutes from "./routes/submission.routes";
import topicRoutes from "./routes/topic.routes";
import progressRoutes from "./routes/progress.routes";
import learningRoutes from "./routes/learning.routes";
import { HealthController } from "./controllers/health.controller";
import { errorHandler } from "./middlewares/error-handler.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "AI Learning Assistant API Running",
  });
});

app.get("/health", HealthController.getHealth);
app.get("/health/db", HealthController.getDbHealth);
app.get("/health/ai", HealthController.getAiHealth);

app.use("/api/auth", authRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api/tracks", trackRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/progress", progressRoutes);

app.use(errorHandler);

export default app;
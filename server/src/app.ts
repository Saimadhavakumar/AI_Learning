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

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "API running on port 3000"
  });
});

/* THIS LINE ENABLES /api/auth/register */
app.use("/api/auth", authRoutes);
app.use("/api/tracks", trackRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/progress", progressRoutes);

export default app;
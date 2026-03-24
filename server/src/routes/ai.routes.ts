import { Router } from "express";
import aiController from "../controllers/ai.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.post("/generate-roadmap", authenticate, aiController.generateRoadmap);
router.post("/generate-explanation", authenticate, aiController.generateExplanation);
router.post("/generate-quiz", authenticate, aiController.generateQuiz);
router.post("/generate-coding-problem", authenticate, aiController.generateCodingProblem);
router.post("/generate-project", authenticate, aiController.generateProject);
router.post("/generate-execution-plan", authenticate, aiController.generateExecutionPlan);
router.post("/chat", authenticate, aiController.chatWithMentor);

export default router;

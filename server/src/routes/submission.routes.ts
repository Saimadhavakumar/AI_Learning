import { Router } from "express";
import submissionController from "../controllers/submission.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.post("/quizzes", authenticate, submissionController.submitQuiz);
router.post("/coding", authenticate, submissionController.submitCoding);
router.post("/projects", authenticate, submissionController.submitProject);

export default router;

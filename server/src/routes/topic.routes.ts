import { Router } from "express";
import topicController from "../controllers/topic.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.get("/:id", authenticate, topicController.getTopic.bind(topicController));
router.get(
  "/:id/explanation",
  authenticate,
  topicController.getExplanation.bind(topicController)
);
router.get(
  "/:id/quiz",
  authenticate,
  topicController.getQuiz.bind(topicController)
);
router.get(
  "/:id/coding-problems",
  authenticate,
  topicController.getCodingProblems.bind(topicController)
);
router.get(
  "/:id/project",
  authenticate,
  topicController.getProject.bind(topicController)
);

export default router;


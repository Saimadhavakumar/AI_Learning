import { Router } from "express";
import taskController from "../controllers/task.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.get("/today", authenticate, taskController.getTodayTask);
router.patch("/:taskId/complete", authenticate, taskController.completeTask);

export default router;

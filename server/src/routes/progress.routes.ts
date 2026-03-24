import { Router } from "express";
import progressController from "../controllers/progress.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", authenticate, progressController.getProgress);

export default router;

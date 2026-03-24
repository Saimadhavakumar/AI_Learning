import { Router } from "express";
import practiceController from "../controllers/practice.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.post("/problem", authenticate, practiceController.getProblem);

export default router;

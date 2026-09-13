import { Router } from "express";
import learningController from "../controllers/learning.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { aiRateLimiter } from "../middlewares/rate-limiter.middleware";

const router = Router();

router.use(authenticate);

router.get("/profile", (req, res, next) => learningController.getProfile(req, res, next));
router.post("/profile", (req, res, next) => learningController.saveProfile(req, res, next));

router.post("/diagnostic/generate", aiRateLimiter, (req, res, next) => learningController.generateDiagnostic(req, res, next));
router.get("/diagnostic/:assessmentId", (req, res, next) => learningController.getDiagnostic(req, res, next));
router.post("/diagnostic/submit", (req, res, next) => learningController.submitDiagnostic(req, res, next));

router.get("/mastery", (req, res, next) => learningController.getMasterySummary(req, res, next));
router.get("/next-action", (req, res, next) => learningController.getNextAction(req, res, next));

router.post("/tutor/chat", aiRateLimiter, (req, res, next) => learningController.chatTutor(req, res, next));

export default router;

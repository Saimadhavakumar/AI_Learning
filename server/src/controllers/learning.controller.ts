import { Request, Response, NextFunction } from "express";
import { LearnerProfileService } from "../learning/profile/learner-profile.service";
import { DiagnosticService } from "../learning/diagnostic/diagnostic.service";
import { MasteryService } from "../learning/mastery/mastery.service";
import { NextActionService } from "../learning/adaptation/next-action.service";
import tutorAIService from "../ai/services/tutor-ai.service";
import { CreateLearnerProfileSchema } from "../ai/schemas/learner-profile.schema";

export class LearningController {
  public async getProfile(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const profile = await LearnerProfileService.getProfile(userId);
      res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  }

  public async saveProfile(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const validated = CreateLearnerProfileSchema.parse(req.body);
      const profile = await LearnerProfileService.upsertProfile(userId, validated);
      res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  }

  public async generateDiagnostic(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const profile = await LearnerProfileService.getProfile(userId);
      const subject = req.body.subject || profile?.subject || "Programming";
      const level = profile?.declaredLevel || "COMPLETE_BEGINNER";

      const assessment = await DiagnosticService.generateAssessment(userId, subject, level);
      res.json({ success: true, data: assessment });
    } catch (error) {
      next(error);
    }
  }

  public async getDiagnostic(req: any, res: Response, next: NextFunction) {
    try {
      const { assessmentId } = req.params;
      const assessment = await DiagnosticService.getAssessment(assessmentId);
      res.json({ success: true, data: assessment });
    } catch (error) {
      next(error);
    }
  }

  public async submitDiagnostic(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const { assessmentId, answers } = req.body;
      if (!assessmentId || !answers) {
        return res.status(400).json({ success: false, message: "assessmentId and answers are required" });
      }

      const result = await DiagnosticService.evaluateAssessment(userId, assessmentId, answers);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  public async getMasterySummary(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const summary = await MasteryService.getUserMasterySummary(userId);
      res.json({ success: true, data: summary });
    } catch (error) {
      next(error);
    }
  }

  public async getNextAction(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const recommendation = await NextActionService.getNextBestAction(userId);
      res.json({ success: true, data: recommendation });
    } catch (error) {
      next(error);
    }
  }

  public async chatTutor(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const { message, topicId } = req.body;
      if (!message) {
        return res.status(400).json({ success: false, message: "message is required" });
      }

      const reply = await tutorAIService.chatWithTutor(userId, message, topicId);
      res.json({ success: true, data: reply });
    } catch (error) {
      next(error);
    }
  }
}

export default new LearningController();

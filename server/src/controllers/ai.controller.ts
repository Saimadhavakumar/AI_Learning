import { Request, Response } from "express";
import aiService from "../services/ai.service";

class AiController {

    // POST /api/ai/generate-roadmap
    async generateRoadmap(req: Request, res: Response) {
        try {
            const { trackTitle, durationDays } = req.body;
            if (!trackTitle || !durationDays) {
                return res.status(400).json({ message: "trackTitle and durationDays are required" });
            }
            const data = await aiService.generateRoadmap(trackTitle, durationDays);
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // POST /api/ai/generate-explanation
    async generateExplanation(req: Request, res: Response) {
        try {
            const { topicTitle, trackTitle, difficultyLevel, language } = req.body;
            if (!topicTitle || !trackTitle || !difficultyLevel) {
                return res.status(400).json({ message: "topicTitle, trackTitle, and difficultyLevel are required" });
            }
            const data = await aiService.generateExplanation(topicTitle, trackTitle, difficultyLevel, language);
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // POST /api/ai/generate-quiz
    async generateQuiz(req: Request, res: Response) {
        try {
            const { topicTitle } = req.body;
            if (!topicTitle) {
                return res.status(400).json({ message: "topicTitle is required" });
            }
            const data = await aiService.generateQuiz(topicTitle);
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // POST /api/ai/generate-coding-problem
    async generateCodingProblem(req: Request, res: Response) {
        try {
            const { topicTitle, difficultyLevel } = req.body;
            if (!topicTitle || !difficultyLevel) {
                return res.status(400).json({ message: "topicTitle and difficultyLevel are required" });
            }
            const data = await aiService.generateCodingProblem(topicTitle, difficultyLevel);
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // POST /api/ai/generate-project
    async generateProject(req: Request, res: Response) {
        try {
            const { topicTitle, trackTitle } = req.body;
            if (!topicTitle || !trackTitle) {
                return res.status(400).json({ message: "topicTitle and trackTitle are required" });
            }
            const data = await aiService.generateProject(topicTitle, trackTitle);
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // POST /api/ai/generate-execution-plan
    async generateExecutionPlan(req: Request, res: Response) {
        try {
            const { goal, context } = req.body;
            if (!goal) {
                return res.status(400).json({ message: "goal is required" });
            }
            const data = await aiService.generateExecutionPlan(goal, context || {});
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // POST /api/ai/chat
    async chatWithMentor(req: Request, res: Response) {
        try {
            const { message, context } = req.body;
            if (!message) {
                return res.status(400).json({ message: "message is required" });
            }
            const data = await aiService.chatWithMentor(message, context || {});
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }
}

export default new AiController();

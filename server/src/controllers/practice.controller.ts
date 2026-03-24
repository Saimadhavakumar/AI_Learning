import { Request, Response } from "express";
import aiService from "../services/ai.service";

class PracticeController {
    async getProblem(req: Request, res: Response) {
        try {
            const { topic, language } = req.body;

            if (!topic) {
                return res.status(400).json({ message: "Topic is required" });
            }

            const problemResponse = await aiService.generateCodingProblem(topic, "INTERMEDIATE");

            res.json(problemResponse);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }
}

export default new PracticeController();

import { Request, Response } from "express";
import * as submissionService from "../services/submission.service";

class SubmissionController {

    // POST /api/submissions/quizzes
    async submitQuiz(req: any, res: Response) {
        try {
            const userId = req.user.id;
            const { quizId, userAnswers } = req.body;

            if (!quizId || !userAnswers) {
                return res.status(400).json({ message: "quizId and userAnswers required" });
            }

            const result = await submissionService.submitQuiz(userId, quizId, userAnswers);
            res.json(result);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // POST /api/submissions/coding
    async submitCoding(req: any, res: Response) {
        try {
            const userId = req.user.id;
            const { problemId, codeText, language } = req.body;

            if (!problemId || !codeText || !language) {
                return res.status(400).json({ message: "problemId, codeText, and language required" });
            }

            const result = await submissionService.submitCodingProblem(userId, problemId, codeText, language);
            res.json(result);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // POST /api/submissions/projects
    async submitProject(req: any, res: Response) {
        try {
            const userId = req.user.id;
            const { projectId, repoUrl } = req.body;

            if (!projectId || !repoUrl) {
                return res.status(400).json({ message: "projectId and repoUrl required" });
            }

            const result = await submissionService.submitProject(userId, projectId, repoUrl);
            res.json(result);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }
}

export default new SubmissionController();

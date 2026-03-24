import { Request, Response } from "express";
import topicService from "../services/topic.service";

class TopicController {
  // GET /api/topics/:id
  async getTopic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const topic = await topicService.getTopic(id);
      res.json(topic);
    } catch (error: any) {
      if (error.message === "Topic not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  }

  // GET /api/topics/:id/explanation
  async getExplanation(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const explanation = await topicService.getOrGenerateExplanation(id);
      res.json(explanation);
    } catch (error: any) {
      if (error.message === "Topic not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  }

  // GET /api/topics/:id/quiz
  async getQuiz(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const quiz = await topicService.getOrGenerateQuiz(id);
      res.json(quiz);
    } catch (error: any) {
      if (error.message === "Topic not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  }

  // GET /api/topics/:id/coding-problems
  async getCodingProblems(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const problems = await topicService.getOrGenerateCodingProblems(id);
      res.json(problems);
    } catch (error: any) {
      if (error.message === "Topic not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  }
  // GET /api/topics/:id/project
  async getProject(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const project = await topicService.getOrGenerateProject(id);
      res.json(project);
    } catch (error: any) {
      if (error.message === "Topic not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  }
}

export default new TopicController();


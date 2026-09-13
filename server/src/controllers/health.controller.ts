import { Request, Response } from "express";
import prisma from "../utils/prisma";
import AIProviderFactory from "../ai/providers/ai-provider.factory";

export class HealthController {
  public static async getHealth(req: Request, res: Response) {
    res.json({
      status: "UP",
      timestamp: new Date().toISOString(),
      service: "AI Learning Assistant API",
    });
  }

  public static async getDbHealth(req: Request, res: Response) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "UP", component: "database" });
    } catch (err: any) {
      res.status(503).json({ status: "DOWN", component: "database", error: err.message });
    }
  }

  public static async getAiHealth(req: Request, res: Response) {
    try {
      const provider = AIProviderFactory.getProvider();
      res.json({ status: "UP", component: "ai_provider", provider: provider.name });
    } catch (err: any) {
      res.status(503).json({ status: "DOWN", component: "ai_provider", error: err.message });
    }
  }
}

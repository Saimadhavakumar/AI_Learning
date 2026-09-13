import AIProviderFactory from "../providers/ai-provider.factory";
import { roadmapPromptV1 } from "../prompts/roadmap.prompts";
import { RoadmapSchema, RoadmapType } from "../schemas/roadmap.schema";
import { AILoggerService } from "../observability/ai-logger.service";

export class RoadmapAIService {
  async generatePersonalizedRoadmap(
    userId: string,
    subject: string,
    durationDays: number,
    goal: string,
    level: string,
    skillMap?: any
  ): Promise<RoadmapType> {
    const provider = AIProviderFactory.getProvider();
    const systemPrompt = roadmapPromptV1.systemInstruction;
    const userPrompt = roadmapPromptV1.buildUserPrompt(subject, durationDays, goal, level, skillMap);

    const startTime = Date.now();
    try {
      const result = await provider.generateStructured<RoadmapType>({
        systemPrompt,
        userPrompt,
        schema: RoadmapSchema,
        temperature: 0.5,
      });

      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "generatePersonalizedRoadmap",
        latencyMs: Date.now() - startTime,
        success: true,
      });

      return result;
    } catch (error: any) {
      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "generatePersonalizedRoadmap",
        latencyMs: Date.now() - startTime,
        success: false,
      });
      throw error;
    }
  }
}

export default new RoadmapAIService();

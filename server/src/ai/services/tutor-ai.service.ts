import AIProviderFactory from "../providers/ai-provider.factory";
import { tutorPromptV1 } from "../prompts/tutor.prompts";
import { TutorResponseSchema, TutorResponseType } from "../schemas/tutor.schema";
import { LearnerContextService } from "../context/learner-context.service";
import { LearnerMemoryService } from "../memory/learner-memory.service";
import { AILoggerService } from "../observability/ai-logger.service";

export class TutorAIService {
  async chatWithTutor(userId: string, message: string, topicId?: string): Promise<TutorResponseType> {
    const provider = AIProviderFactory.getProvider();
    const context = await LearnerContextService.getLearnerContext(userId, topicId);
    const memories = await LearnerMemoryService.getMisconceptions(userId);

    const systemPrompt = tutorPromptV1.systemInstruction;
    const userPrompt = tutorPromptV1.buildUserPrompt(message, context, memories);

    const startTime = Date.now();
    try {
      const result = await provider.generateStructured<TutorResponseType>({
        systemPrompt,
        userPrompt,
        schema: TutorResponseSchema,
        temperature: 0.6,
      });

      if (result.extractedMisconceptions && result.extractedMisconceptions.length > 0) {
        for (const disc of result.extractedMisconceptions) {
          await LearnerMemoryService.recordMisconception(userId, context.activeTopicTitle ?? "General", disc);
        }
      }

      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "chatWithTutor",
        latencyMs: Date.now() - startTime,
        success: true,
      });

      return result;
    } catch (error: any) {
      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "chatWithTutor",
        latencyMs: Date.now() - startTime,
        success: false,
      });
      throw error;
    }
  }
}

export default new TutorAIService();

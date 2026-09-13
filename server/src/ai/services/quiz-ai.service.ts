import AIProviderFactory from "../providers/ai-provider.factory";
import { quizPromptV1 } from "../prompts/quiz.prompts";
import { QuizSchema, QuizType } from "../schemas/quiz.schema";
import { AILoggerService } from "../observability/ai-logger.service";

export class QuizAIService {
  async generateQuiz(userId: string, topicTitle: string, difficulty = "INTERMEDIATE"): Promise<QuizType> {
    const provider = AIProviderFactory.getProvider();
    const systemPrompt = quizPromptV1.systemInstruction;
    const userPrompt = quizPromptV1.buildUserPrompt(topicTitle, difficulty);

    const startTime = Date.now();
    try {
      const result = await provider.generateStructured<QuizType>({
        systemPrompt,
        userPrompt,
        schema: QuizSchema,
        temperature: 0.5,
      });

      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "generateQuiz",
        latencyMs: Date.now() - startTime,
        success: true,
      });

      return result;
    } catch (error: any) {
      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "generateQuiz",
        latencyMs: Date.now() - startTime,
        success: false,
      });
      throw error;
    }
  }
}

export default new QuizAIService();

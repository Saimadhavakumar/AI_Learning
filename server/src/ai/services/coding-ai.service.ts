import AIProviderFactory from "../providers/ai-provider.factory";
import { codingPromptV1 } from "../prompts/coding.prompts";
import { CodingProblemSchema, CodingProblemType, CodingEvaluationSchema, CodingEvaluationType } from "../schemas/coding.schema";
import { AILoggerService } from "../observability/ai-logger.service";

export class CodingAIService {
  async generateProblem(userId: string, topicTitle: string, difficultyLevel: string): Promise<CodingProblemType> {
    const provider = AIProviderFactory.getProvider();
    const systemPrompt = codingPromptV1.problemSystemInstruction;
    const userPrompt = codingPromptV1.buildProblemPrompt(topicTitle, difficultyLevel);

    const startTime = Date.now();
    try {
      const result = await provider.generateStructured<CodingProblemType>({
        systemPrompt,
        userPrompt,
        schema: CodingProblemSchema,
        temperature: 0.6,
      });

      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "generateCodingProblem",
        latencyMs: Date.now() - startTime,
        success: true,
      });

      return result;
    } catch (error: any) {
      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "generateCodingProblem",
        latencyMs: Date.now() - startTime,
        success: false,
      });
      throw error;
    }
  }

  async evaluateSubmission(
    userId: string,
    problemDescription: string,
    userCode: string,
    language: string
  ): Promise<CodingEvaluationType> {
    const provider = AIProviderFactory.getProvider();
    const systemPrompt = codingPromptV1.evaluationSystemInstruction;
    const userPrompt = codingPromptV1.buildEvaluationPrompt(problemDescription, userCode, language);

    const startTime = Date.now();
    try {
      const result = await provider.generateStructured<CodingEvaluationType>({
        systemPrompt,
        userPrompt,
        schema: CodingEvaluationSchema,
        temperature: 0.3,
      });

      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "evaluateCodingSubmission",
        latencyMs: Date.now() - startTime,
        success: true,
      });

      return result;
    } catch (error: any) {
      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "evaluateCodingSubmission",
        latencyMs: Date.now() - startTime,
        success: false,
      });
      throw error;
    }
  }
}

export default new CodingAIService();

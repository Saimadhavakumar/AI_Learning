import AIProviderFactory from "../providers/ai-provider.factory";
import { diagnosticPromptV1 } from "../prompts/diagnostic.prompts";
import { DiagnosticAssessmentSchema, DiagnosticAssessmentType } from "../schemas/diagnostic.schema";
import { AILoggerService } from "../observability/ai-logger.service";

export class DiagnosticAIService {
  async generateDiagnostic(userId: string, subject: string, declaredLevel: string): Promise<DiagnosticAssessmentType> {
    const provider = AIProviderFactory.getProvider();
    const systemPrompt = diagnosticPromptV1.systemInstruction;
    const userPrompt = diagnosticPromptV1.buildUserPrompt(subject, declaredLevel);

    const startTime = Date.now();
    try {
      const result = await provider.generateStructured<DiagnosticAssessmentType>({
        systemPrompt,
        userPrompt,
        schema: DiagnosticAssessmentSchema,
        temperature: 0.6,
      });

      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "generateDiagnostic",
        latencyMs: Date.now() - startTime,
        success: true,
      });

      return result;
    } catch (error: any) {
      await AILoggerService.logUsage({
        userId,
        provider: provider.name,
        model: process.env.AI_MODEL || "default",
        operation: "generateDiagnostic",
        latencyMs: Date.now() - startTime,
        success: false,
      });
      throw error;
    }
  }
}

export default new DiagnosticAIService();

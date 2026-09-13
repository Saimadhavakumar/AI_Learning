import { GoogleGenAI } from "@google/genai";
import { AIProvider, AIStructuredRequest } from "./ai.provider";

export class GeminiProvider implements AIProvider {
  name = "Gemini";
  private ai: GoogleGenAI | null = null;
  private modelName: string;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "your_gemini_api_key_here") {
      this.ai = new GoogleGenAI({ apiKey });
    }
    this.modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  }

  async generateText(systemPrompt: string, userPrompt: string, temperature = 0.7): Promise<string> {
    if (!this.ai) {
      throw new Error("Gemini API key is not configured");
    }
    try {
      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: `${systemPrompt}\n\n${userPrompt}`,
      });

      return response.text || "";
    } catch (error: any) {
      console.error(`[GeminiProvider] Error: ${error.message}`);
      throw new Error(`Gemini AI generation failed: ${error.message}`);
    }
  }

  async generateStructured<T>(request: AIStructuredRequest<T>): Promise<T> {
    if (!this.ai) {
      throw new Error("Gemini API key is not configured");
    }
    try {
      const prompt = `${request.systemPrompt}\n\n${request.userPrompt}\n\nOutput strictly valid JSON.`;
      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      const text = response.text || "";
      const cleanText = text.replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanText);

      if (request.schema) {
        return request.schema.parse(parsed);
      }

      return parsed as T;
    } catch (error: any) {
      console.error(`[GeminiProvider Structured Error]: ${error.message}`);
      throw error;
    }
  }
}

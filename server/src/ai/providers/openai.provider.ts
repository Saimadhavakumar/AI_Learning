import OpenAI from "openai";
import { AIProvider, AIStructuredRequest } from "./ai.provider";

export class OpenAIProvider implements AIProvider {
  name = "OpenAI";
  private client: OpenAI;
  private modelName: string;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    this.client = new OpenAI({ apiKey: apiKey || "dummy_key" });
    this.modelName = process.env.OPENAI_MODEL || "gpt-4o-mini";
  }

  async generateText(systemPrompt: string, userPrompt: string, temperature = 0.7): Promise<string> {
    try {
      const completion = await this.client.chat.completions.create({
        model: this.modelName,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature,
      });

      return completion.choices[0]?.message?.content || "";
    } catch (error: any) {
      console.error(`[OpenAIProvider] Error: ${error.message}`);
      throw new Error(`OpenAI AI generation failed: ${error.message}`);
    }
  }

  async generateStructured<T>(request: AIStructuredRequest<T>): Promise<T> {
    try {
      const completion = await this.client.chat.completions.create({
        model: this.modelName,
        messages: [
          { role: "system", content: request.systemPrompt },
          { role: "user", content: request.userPrompt },
        ],
        temperature: request.temperature ?? 0.5,
        response_format: { type: "json_object" },
      });

      const text = completion.choices[0]?.message?.content || "";
      const cleanText = text.replace(/```json/gi, "").replace(/```/g, "").trim();

      if (!cleanText) {
        throw new Error("Empty JSON output from OpenAI");
      }

      const parsed = JSON.parse(cleanText);

      if (request.schema) {
        return request.schema.parse(parsed);
      }

      return parsed as T;
    } catch (error: any) {
      console.error(`[OpenAIProvider Structured Error]: ${error.message}`);
      throw error;
    }
  }
}

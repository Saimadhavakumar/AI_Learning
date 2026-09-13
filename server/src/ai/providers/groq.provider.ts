import Groq from "groq-sdk";
import { AIProvider, AIStructuredRequest } from "./ai.provider";

export class GroqProvider implements AIProvider {
  name = "Groq";
  private client: Groq;
  private modelName: string;

  constructor() {
    const apiKey = process.env.GROQ_API_KEY;
    this.client = new Groq({ apiKey: apiKey || "dummy_key" });
    this.modelName = process.env.AI_MODEL || "llama-3.3-70b-versatile";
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
      console.error(`[GroqProvider] Error: ${error.message}`);
      throw new Error(`Groq AI generation failed: ${error.message}`);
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
        throw new Error("Empty JSON output from Groq");
      }

      const parsed = JSON.parse(cleanText);

      if (request.schema) {
        return request.schema.parse(parsed);
      }

      return parsed as T;
    } catch (error: any) {
      console.error(`[GroqProvider Structured Error]: ${error.message}`);
      throw error;
    }
  }
}

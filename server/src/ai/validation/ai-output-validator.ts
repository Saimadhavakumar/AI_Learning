import { ZodSchema } from "zod";

export class AIOutputValidator {
  public static validateAndRepair<T>(rawText: string, schema: ZodSchema<T>): T {
    const cleanText = rawText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    if (!cleanText) {
      throw new Error("AI Output Validator: Received empty response from model");
    }

    let parsed: any;
    try {
      parsed = JSON.parse(cleanText);
    } catch (parseError: any) {
      console.error("[AI Output Validator] JSON Parse Failure:", parseError.message);
      throw new Error(`AI returned invalid JSON: ${parseError.message}`);
    }

    const result = schema.safeParse(parsed);
    if (!result.success) {
      console.error("[AI Output Validator] Schema Validation Failure:", result.error.format());
      throw new Error(`AI output failed schema validation: ${result.error.message}`);
    }

    return result.data;
  }
}

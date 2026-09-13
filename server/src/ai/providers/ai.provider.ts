export interface AIStructuredRequest<T> {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  schema?: any; // Zod schema for validation
}

export interface AIProvider {
  name: string;
  generateText(systemPrompt: string, userPrompt: string, temperature?: number): Promise<string>;
  generateStructured<T>(request: AIStructuredRequest<T>): Promise<T>;
}

import { AIProvider } from "./ai.provider";
import { FallbackAIProvider } from "./fallback.provider";

export class AIProviderFactory {
  private static instance: AIProvider;

  public static getProvider(): AIProvider {
    if (!this.instance) {
      this.instance = new FallbackAIProvider();
      console.log("[AI Gateway] Initialized FallbackAIProvider");
    }
    return this.instance;
  }
}

export default AIProviderFactory;

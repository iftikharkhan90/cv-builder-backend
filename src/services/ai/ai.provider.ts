/**
 * Provider abstraction (Strategy pattern + Dependency Inversion).
 *
 * The AI service depends ONLY on this interface, never on Anthropic/OpenAI SDKs
 * directly. Swapping or load-balancing providers (by cost, latency, or availability)
 * becomes a config change, and providers are trivially mockable in tests.
 */
export interface AICompletionParams {
  system?: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface IAIProvider {
  readonly name: string;
  complete(params: AICompletionParams): Promise<string>;
}

import { env } from '../../config/env';
import { logger } from '../../config/logger';
import type { IAIProvider } from './ai.provider';
import { ClaudeProvider } from './claude.provider';
import { OpenAIProvider } from './openai.provider';

/**
 * Factory + lazy singleton. The provider is instantiated on first use (so the app
 * boots even if an unused provider's key is missing) and selected by AI_PROVIDER.
 */
let instance: IAIProvider | null = null;

export function getAIProvider(): IAIProvider {
  if (instance) return instance;
  instance = env.AI_PROVIDER === 'openai' ? new OpenAIProvider() : new ClaudeProvider();
  logger.info(`AI provider initialized: ${instance.name}`);
  return instance;
}

/** Test/runtime override hook (e.g. inject a mock provider). */
export function setAIProvider(provider: IAIProvider): void {
  instance = provider;
}

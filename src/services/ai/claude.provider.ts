import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import type { AICompletionParams, IAIProvider } from './ai.provider';

/** Anthropic Claude implementation of the AI provider contract. */
export class ClaudeProvider implements IAIProvider {
  readonly name = 'claude';
  private readonly client: Anthropic;

  constructor() {
    if (!env.ANTHROPIC_API_KEY) {
      throw ApiError.internal('ANTHROPIC_API_KEY is not configured');
    }
    this.client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }

  async complete({ system, prompt, maxTokens = 1024, temperature = 0.7 }: AICompletionParams) {
    const res = await this.client.messages.create({
      model: env.ANTHROPIC_MODEL,
      max_tokens: maxTokens,
      temperature,
      system,
      messages: [{ role: 'user', content: prompt }],
    });
    const block = res.content.find((c) => c.type === 'text');
    return block && block.type === 'text' ? block.text.trim() : '';
  }
}

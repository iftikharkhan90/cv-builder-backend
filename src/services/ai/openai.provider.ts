import OpenAI from 'openai';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import type { AICompletionParams, IAIProvider } from './ai.provider';

/** OpenAI implementation — interchangeable with ClaudeProvider behind IAIProvider. */
export class OpenAIProvider implements IAIProvider {
  readonly name = 'openai';
  private readonly client: OpenAI;

  constructor() {
    if (!env.OPENAI_API_KEY) {
      throw ApiError.internal('OPENAI_API_KEY is not configured');
    }
    this.client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }

  async complete({ system, prompt, maxTokens = 1024, temperature = 0.7 }: AICompletionParams) {
    const res = await this.client.chat.completions.create({
      model: env.OPENAI_MODEL,
      max_tokens: maxTokens,
      temperature,
      messages: [
        ...(system ? [{ role: 'system' as const, content: system }] : []),
        { role: 'user' as const, content: prompt },
      ],
    });
    return res.choices[0]?.message?.content?.trim() ?? '';
  }
}

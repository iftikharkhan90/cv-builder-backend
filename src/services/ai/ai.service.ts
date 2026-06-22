import { getAIProvider } from './ai.factory';
import { userRepository } from '../../repositories/user.repository';
import { getCountryConfig } from '../../shared/countryConfigs';
import { extractKeywords } from '../ats/ats.engine';
import { ApiError } from '../../utils/ApiError';
import { AI_CREDIT_COST } from '../../utils/constants';
import { logger } from '../../config/logger';
import type { ExperienceItem } from '../../types';

/**
 * AI application service.
 *
 * Responsibilities (business logic only — provider calls delegated to IAIProvider):
 *  1. Server-side credit metering. Credits are decremented atomically BEFORE the call
 *     and refunded if the provider fails — the client is never trusted for billing.
 *  2. Locale-aware prompt construction using country CV conventions.
 *  3. Output parsing/normalization.
 */
class AIService {
  /** Atomic spend with automatic refund-on-failure wrapper. */
  private async withCredits<T>(userId: string, cost: number, op: () => Promise<T>): Promise<T> {
    const charged = await userRepository.decrementCredits(userId, cost);
    if (!charged) throw ApiError.payment('Insufficient AI credits. Upgrade your plan.');
    try {
      return await op();
    } catch (err) {
      // Refund on provider failure so users aren't billed for our errors.
      await userRepository.updateById(userId, { $inc: { aiCredits: cost } } as never);
      logger.error('AI op failed; credits refunded', { userId, cost, err });
      throw err instanceof ApiError ? err : ApiError.internal('AI generation failed');
    }
  }

  /** Generate an ATS-optimized professional summary / career objective. */
  async generateSummary(
    userId: string,
    input: {
      country: string;
      jobTitle: string;
      skills: string[];
      experience: ExperienceItem[];
      jobDescription?: string;
    },
  ): Promise<string> {
    const config = getCountryConfig(input.country);
    if (!config) throw ApiError.badRequest(`Unsupported country: ${input.country}`);

    return this.withCredits(userId, AI_CREDIT_COST.GENERATE_SUMMARY, async () => {
      const keywords = input.jobDescription ? extractKeywords(input.jobDescription).join(', ') : '';
      const expSummary = input.experience.map((e) => `${e.role} at ${e.company}`).join('; ');
      const framing =
        input.country === 'UAE' ? 'Frame as a Career Objective.' : 'Frame as a Professional Summary.';

      const prompt = [
        `Write a professional CV summary (3-4 sentences, 60-80 words) for a ${input.jobTitle} targeting ${input.country}.`,
        `Key skills: ${input.skills.join(', ')}`,
        `Experience: ${expSummary}`,
        keywords && `Relevant keywords to include naturally: ${keywords}`,
        `Country CV style: ${config.style}.`,
        framing,
        'Return ONLY the summary text, with no labels, quotes, or markdown.',
      ]
        .filter(Boolean)
        .join('\n');

      const text = await getAIProvider().complete({
        system: 'You are an expert resume writer specializing in ATS-optimized, country-specific CVs.',
        prompt,
        maxTokens: 300,
      });
      return text;
    });
  }

  /** Rewrite bullets into quantified, STAR-method, action-verb-led achievements. */
  async enhanceBullets(
    userId: string,
    input: {
      country: string;
      role: string;
      company: string;
      bullets: string[];
      jobDescription?: string;
    },
  ): Promise<string[]> {
    return this.withCredits(userId, AI_CREDIT_COST.ENHANCE_BULLETS, async () => {
      const keywords = input.jobDescription ? extractKeywords(input.jobDescription).join(', ') : '';
      const original = input.bullets.filter(Boolean).map((b, i) => `${i + 1}. ${b}`).join('\n');

      const prompt = [
        `Improve these CV bullet points using the STAR framework for a role: ${input.role} at ${input.company}, targeting ${input.country}.`,
        'Original bullets:',
        original,
        '',
        'Rules:',
        '- Start each with a strong action verb (Led, Built, Reduced, Optimized, Delivered...).',
        '- Add quantified outcomes where plausible (%, $, numbers, time saved).',
        keywords && `- Naturally incorporate these keywords: ${keywords}.`,
        '- Keep each bullet under 24 words.',
        '- Return ONLY numbered bullets, no other text.',
      ]
        .filter(Boolean)
        .join('\n');

      const text = await getAIProvider().complete({
        system: 'You are an expert resume writer. You return only numbered bullet points.',
        prompt,
        maxTokens: 500,
      });

      const parsed = text
        .split('\n')
        .filter((l) => /^\s*\d+\./.test(l))
        .map((l) => l.replace(/^\s*\d+\.\s*/, '').trim())
        .filter(Boolean);

      return parsed.length ? parsed : input.bullets;
    });
  }
}

export const aiService = new AIService();

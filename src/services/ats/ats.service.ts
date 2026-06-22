import { computeAtsScore } from './ats.engine';
import { cacheService } from '../cache.service';
import { resumeRepository } from '../../repositories/resume.repository';
import { ApiError } from '../../utils/ApiError';
import { CACHE_TTL } from '../../utils/constants';
import crypto from 'node:crypto';
import type { AtsResult, ExperienceItem } from '../../types';

/**
 * ATS application service: orchestrates the pure engine with persistence + caching.
 * Score requests are cached keyed on a hash of (resume content + JD) so re-scoring
 * an unchanged resume against the same JD is free — meaningful at high traffic.
 */
class AtsService {
  /** Flatten a resume's scorable text + bullets into engine input. */
  private buildText(input: {
    summary?: string;
    skills: string[];
    experience: ExperienceItem[];
  }): { resumeText: string; bullets: string[] } {
    const bullets = input.experience.flatMap((e) => e.bullets ?? []);
    const resumeText = [input.summary ?? '', input.skills.join(' '), ...bullets].join(' ');
    return { resumeText, bullets };
  }

  scoreFromData(
    input: { summary?: string; skills: string[]; experience: ExperienceItem[] },
    jobDescription: string,
  ): AtsResult {
    const { resumeText, bullets } = this.buildText(input);
    return computeAtsScore({ resumeText, jobDescription, bullets });
  }

  /** Score a persisted resume (ownership-checked), persist the score, cache the result. */
  async scoreResume(resumeId: string, userId: string, jobDescription: string): Promise<AtsResult> {
    const resume = await resumeRepository.findByIdForUser(resumeId, userId);
    if (!resume) throw ApiError.notFound('Resume not found');

    const { resumeText, bullets } = this.buildText({
      summary: resume.summary,
      skills: resume.skills,
      experience: resume.experience,
    });

    const cacheKey = `ats:${resumeId}:${this.hash(resumeText + jobDescription)}`;
    const result = await cacheService.remember<AtsResult>(cacheKey, CACHE_TTL.ATS_RESULT, async () =>
      computeAtsScore({ resumeText, jobDescription, bullets }),
    );

    // Persist latest score for dashboard analytics (fire-and-forget semantics are fine here).
    await resumeRepository.updateById(resumeId, { atsScore: result.score });
    return result;
  }

  private hash(s: string): string {
    return crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
  }
}

export const atsService = new AtsService();

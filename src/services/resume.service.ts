import { resumeRepository } from '../repositories/resume.repository';
import { userRepository } from '../repositories/user.repository';
import { atsService } from './ats/ats.service';
import { getCountryConfig } from '../shared/countryConfigs';
import { ApiError } from '../utils/ApiError';
import { PLAN_LIMITS } from '../utils/constants';
import type { IResume } from '../models/resume.model';

/**
 * Resume service — CRUD with ownership enforcement and plan-based quotas.
 * All authorization (does this user own/have-quota-for this resume?) is enforced
 * HERE, not in controllers, so it can't be bypassed by a new entry point.
 */
class ResumeService {
  async create(userId: string, payload: Partial<IResume>): Promise<IResume> {
    if (!payload.country || !getCountryConfig(payload.country)) {
      throw ApiError.badRequest('A valid target country is required');
    }

    // Enforce per-plan resume cap.
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.unauthorized();
    const cap = PLAN_LIMITS[user.subscription].maxResumes;
    const current = await resumeRepository.count({ userId });
    if (current >= cap) {
      throw ApiError.forbidden(`Plan limit reached (${cap} resumes). Upgrade to create more.`);
    }

    return resumeRepository.create({ ...payload, userId } as unknown as Partial<IResume>);
  }

  async getById(id: string, userId: string): Promise<IResume> {
    const resume = await resumeRepository.findByIdForUser(id, userId);
    if (!resume) throw ApiError.notFound('Resume not found');
    return resume;
  }

  list(userId: string, page = 1, limit = 10, search?: string) {
    return resumeRepository.listForUser({ userId, page, limit, search });
  }

  async update(id: string, userId: string, payload: Partial<IResume>): Promise<IResume> {
    await this.getById(id, userId); // ownership check
    // Re-derive ATS score on content changes when a JD isn't supplied is out of scope here;
    // explicit scoring goes through atsService. We just persist the patch.
    const updated = await resumeRepository.updateById(id, payload);
    if (!updated) throw ApiError.notFound('Resume not found');
    return updated;
  }

  async remove(id: string, userId: string): Promise<void> {
    const deleted = await resumeRepository.deleteForUser(id, userId);
    if (!deleted) throw ApiError.notFound('Resume not found');
  }

  /** Dashboard analytics: counts + ATS aggregates + credit usage. */
  async dashboard(userId: string) {
    const [stats, user, recent] = await Promise.all([
      resumeRepository.statsForUser(userId),
      userRepository.findById(userId),
      resumeRepository.listForUser({ userId, page: 1, limit: 5 }),
    ]);
    const cap = user ? PLAN_LIMITS[user.subscription] : PLAN_LIMITS.free;
    return {
      totalResumes: stats.total,
      avgAtsScore: stats.avgAts,
      bestAtsScore: stats.maxAts,
      aiCredits: user?.aiCredits ?? 0,
      creditCap: cap.credits,
      plan: user?.subscription,
      recentResumes: recent.items,
    };
  }

  /** Convenience: score a resume's current content against a JD via the ATS service. */
  scoreAgainstJD(id: string, userId: string, jobDescription: string) {
    return atsService.scoreResume(id, userId, jobDescription);
  }
}

export const resumeService = new ResumeService();

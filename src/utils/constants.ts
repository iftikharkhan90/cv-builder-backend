import { SubscriptionPlan } from '../types';

/** AI credit cost per operation. Centralized so pricing changes are one-liners. */
export const AI_CREDIT_COST = {
  GENERATE_SUMMARY: 1,
  ENHANCE_BULLETS: 1,
  ATS_SCORE: 1,
} as const;

/** Monthly credit allotment + entitlements per plan. */
export const PLAN_LIMITS: Record<SubscriptionPlan, { credits: number; maxResumes: number }> = {
  [SubscriptionPlan.FREE]: { credits: 10, maxResumes: 2 },
  [SubscriptionPlan.PRO]: { credits: 200, maxResumes: 50 },
  [SubscriptionPlan.ENTERPRISE]: { credits: 5000, maxResumes: 1000 },
};

export const REFRESH_COOKIE_NAME = 'refresh_token';

/** Cache TTLs (seconds). */
export const CACHE_TTL = {
  TEMPLATES: 60 * 60, // templates rarely change
  ATS_RESULT: 60 * 10,
} as const;

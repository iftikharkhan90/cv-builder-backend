import { z } from 'zod';
import { SUPPORTED_COUNTRIES } from '../shared/countryConfigs';

const countryEnum = z.enum(SUPPORTED_COUNTRIES as [string, ...string[]]);

export const generateSummarySchema = z.object({
  country: countryEnum,
  jobTitle: z.string().min(1),
  skills: z.array(z.string()).default([]),
  experience: z
    .array(z.object({ role: z.string(), company: z.string(), bullets: z.array(z.string()).default([]) }))
    .default([]),
  jobDescription: z.string().optional(),
});

export const enhanceBulletsSchema = z.object({
  country: countryEnum,
  role: z.string().min(1),
  company: z.string().min(1),
  bullets: z.array(z.string().min(1)).min(1),
  jobDescription: z.string().optional(),
});

export const atsScoreSchema = z.object({
  summary: z.string().optional(),
  skills: z.array(z.string()).default([]),
  experience: z
    .array(z.object({ role: z.string(), company: z.string(), bullets: z.array(z.string()).default([]) }))
    .default([]),
  jobDescription: z.string().min(20),
});

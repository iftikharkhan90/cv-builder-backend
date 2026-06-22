import { z } from 'zod';
import { SUPPORTED_COUNTRIES } from '../shared/countryConfigs';

const personalInfoSchema = z.object({
  fullName: z.string().min(1),
  jobTitle: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  linkedin: z.string().optional(),
  location: z.string().optional(),
  photoUrl: z.string().url().optional(),
  dob: z.string().optional(),
  nationality: z.string().optional(),
  maritalStatus: z.string().optional(),
  visaStatus: z.string().optional(),
});

const experienceSchema = z.object({
  role: z.string().min(1),
  company: z.string().min(1),
  location: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  current: z.boolean().optional(),
  bullets: z.array(z.string()).default([]),
});

const educationSchema = z.object({
  degree: z.string().min(1),
  institution: z.string().min(1),
  year: z.string().optional(),
  grade: z.string().optional(),
});

const languageSchema = z.object({ name: z.string().min(1), level: z.string().optional() });
const certificationSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().optional(),
  year: z.string().optional(),
});

// `country` is validated against the supported set — the enum is derived from config
// so adding a country in one place updates validation everywhere.
const countryEnum = z.enum(SUPPORTED_COUNTRIES as [string, ...string[]]);

export const createResumeSchema = z.object({
  title: z.string().min(1).max(120).default('Untitled Resume'),
  country: countryEnum,
  templateId: z.string().optional(),
  personalInfo: personalInfoSchema,
  summary: z.string().optional(),
  experience: z.array(experienceSchema).default([]),
  education: z.array(educationSchema).default([]),
  skills: z.array(z.string()).default([]),
  languages: z.array(languageSchema).default([]),
  certifications: z.array(certificationSchema).default([]),
});

export const updateResumeSchema = createResumeSchema.partial();

export const listResumeQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
  search: z.string().optional(),
});

export const scoreSchema = z.object({ jobDescription: z.string().min(20) });

export const idParamSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id') });

export type CreateResumeInput = z.infer<typeof createResumeSchema>;

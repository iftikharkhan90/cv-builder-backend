import type { Request } from 'express';

/** Role-based access control roles, ordered by privilege. */
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum SubscriptionPlan {
  FREE = 'free',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
}

/** Decoded JWT access-token payload. Kept minimal — never put PII in a JWT. */
export interface AccessTokenPayload {
  sub: string; // user id
  role: UserRole;
  email: string;
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string; // token id, used for rotation/denylisting in Redis
}

/** Request augmented by the auth middleware once a valid access token is verified. */
export interface AuthedRequest extends Request {
  user?: AccessTokenPayload;
}

/** ─── Resume domain value objects (shared shape between API + persistence) ─── */
export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone?: string;
  linkedin?: string;
  location?: string;
  photoUrl?: string;
  // Country-conditional fields:
  dob?: string;
  nationality?: string;
  maritalStatus?: string;
  visaStatus?: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  current?: boolean;
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year?: string;
  grade?: string;
}

export interface LanguageItem {
  name: string;
  level?: string; // CEFR e.g. C1
}

export interface CertificationItem {
  name: string;
  issuer?: string;
  year?: string;
}

export interface AtsResult {
  score: number;
  foundKeywords: string[];
  missingKeywords: string[];
  recommendations: string[];
}

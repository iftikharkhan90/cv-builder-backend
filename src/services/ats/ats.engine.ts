import type { AtsResult } from '../../types';

/**
 * ATS scoring engine — PURE domain logic (no I/O, no DB, no network).
 *
 * Keeping it pure means it is deterministic, trivially unit-testable, and reusable
 * on both server and (mirrored) client. Scoring blends keyword coverage with
 * structural signals that real ATS parsers reward.
 */
const STOPWORDS = new Set([
  'the', 'and', 'or', 'in', 'to', 'a', 'an', 'of', 'for', 'with', 'is', 'are', 'be', 'at', 'by',
  'from', 'we', 'you', 'will', 'your', 'our', 'as', 'on', 'this', 'that', 'have', 'has',
]);

const ACTION_VERBS = [
  'managed', 'developed', 'implemented', 'increased', 'reduced', 'led', 'designed', 'optimized',
  'delivered', 'achieved', 'streamlined', 'established', 'launched', 'directed', 'coordinated',
  'automated', 'deployed', 'negotiated', 'spearheaded', 'transformed', 'built', 'created',
];

export interface AtsEngineInput {
  resumeText: string;
  jobDescription: string;
  bullets: string[];
}

/** Top-N significant keywords from a job description (frequency-ranked, stopword-filtered). */
export function extractKeywords(jd: string, limit = 15): string[] {
  if (!jd.trim()) return [];
  const words = jd.toLowerCase().match(/\b[a-z][a-z0-9+#.]{2,}\b/g) ?? [];
  const freq = new Map<string, number>();
  for (const w of words) {
    if (STOPWORDS.has(w) || w.length <= 3) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w);
}

/**
 * Composite score (0–100):
 *  - 70% keyword coverage (how many JD keywords appear in the resume),
 *  - 15% quantification (bullets containing numbers/metrics),
 *  - 15% strong action-verb openers.
 */
export function computeAtsScore({ resumeText, jobDescription, bullets }: AtsEngineInput): AtsResult {
  const keywords = extractKeywords(jobDescription);
  const haystack = resumeText.toLowerCase();

  const foundKeywords = keywords.filter((k) => haystack.includes(k));
  const missingKeywords = keywords.filter((k) => !haystack.includes(k));
  const coverage = keywords.length ? foundKeywords.length / keywords.length : 0;

  const quantified = bullets.filter((b) => /\d/.test(b)).length;
  const quantScore = bullets.length ? quantified / bullets.length : 0;

  const strong = bullets.filter((b) =>
    ACTION_VERBS.some((v) => b.trim().toLowerCase().startsWith(v)),
  ).length;
  const verbScore = bullets.length ? strong / bullets.length : 0;

  const score = Math.round((coverage * 0.7 + quantScore * 0.15 + verbScore * 0.15) * 100);

  const recommendations = buildRecommendations({
    missingKeywords,
    quantScore,
    verbScore,
    bulletCount: bullets.length,
  });

  return { score, foundKeywords, missingKeywords, recommendations };
}

function buildRecommendations(args: {
  missingKeywords: string[];
  quantScore: number;
  verbScore: number;
  bulletCount: number;
}): string[] {
  const recs: string[] = [];
  if (args.missingKeywords.length) {
    recs.push(
      `Weave these missing keywords in naturally: ${args.missingKeywords.slice(0, 8).join(', ')}.`,
    );
  }
  if (args.quantScore < 0.5) {
    recs.push('Quantify more bullets with metrics (%, $, time saved, scale).');
  }
  if (args.verbScore < 0.6) {
    recs.push('Start more bullets with strong action verbs (Led, Built, Reduced, Optimized).');
  }
  if (args.bulletCount < 6) {
    recs.push('Add more achievement bullets — most roles benefit from 3–5 per position.');
  }
  if (!recs.length) recs.push('Strong match. Keep tailoring per job application.');
  return recs;
}

export { ACTION_VERBS };

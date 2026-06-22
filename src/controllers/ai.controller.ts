import type { Response } from 'express';
import { aiService } from '../services/ai/ai.service';
import { atsService } from '../services/ats/ats.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/ApiResponse';
import type { AuthedRequest } from '../types';

export const generateSummary = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const summary = await aiService.generateSummary(req.user!.sub, req.body);
  res.json(new ApiResponse({ summary }, 'Summary generated'));
});

export const enhanceBullets = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const bullets = await aiService.enhanceBullets(req.user!.sub, req.body);
  res.json(new ApiResponse({ bullets }, 'Bullets enhanced'));
});

/**
 * Stateless ATS scoring on arbitrary resume data (used by the builder before a
 * resume is saved). Pure engine, no credit cost — scoring is cheap and deterministic.
 */
export const scoreAts = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const { jobDescription, ...data } = req.body;
  const result = atsService.scoreFromData(data, jobDescription);
  res.json(new ApiResponse(result, 'ATS scored'));
});

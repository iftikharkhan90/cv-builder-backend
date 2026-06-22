import type { Response } from 'express';
import { resumeService } from '../services/resume.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/ApiResponse';
import type { AuthedRequest } from '../types';

export const createResume = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const resume = await resumeService.create(req.user!.sub, req.body);
  res.status(201).json(new ApiResponse(resume, 'Resume created'));
});

export const listResumes = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const { page, limit, search } = req.query as unknown as {
    page: number;
    limit: number;
    search?: string;
  };
  const { items, meta } = await resumeService.list(req.user!.sub, page, limit, search);
  res.json(new ApiResponse(items, 'OK', meta as unknown as Record<string, unknown>));
});

export const getResume = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const resume = await resumeService.getById(req.params.id, req.user!.sub);
  res.json(new ApiResponse(resume));
});

export const updateResume = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const resume = await resumeService.update(req.params.id, req.user!.sub, req.body);
  res.json(new ApiResponse(resume, 'Resume updated'));
});

export const deleteResume = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await resumeService.remove(req.params.id, req.user!.sub);
  res.json(new ApiResponse(null, 'Resume deleted'));
});

export const scoreResume = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const result = await resumeService.scoreAgainstJD(
    req.params.id,
    req.user!.sub,
    req.body.jobDescription,
  );
  res.json(new ApiResponse(result, 'ATS scored'));
});

export const dashboard = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const data = await resumeService.dashboard(req.user!.sub);
  res.json(new ApiResponse(data));
});

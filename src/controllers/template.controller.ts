import type { Request, Response } from 'express';
import { templateService } from '../services/template.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/ApiResponse';

export const listTemplates = asyncHandler(async (req: Request, res: Response) => {
  const { country } = req.query as { country?: string };
  const templates = country
    ? await templateService.listForCountry(country)
    : await templateService.listAll();
  res.json(new ApiResponse(templates));
});

export const createTemplate = asyncHandler(async (req: Request, res: Response) => {
  const template = await templateService.create(req.body);
  res.status(201).json(new ApiResponse(template, 'Template created'));
});

import type { Request, Response } from 'express';
import { adminService } from '../services/admin.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/ApiResponse';

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 20);
  const { items, meta } = await adminService.listUsers(page, limit, req.query.search as string);
  res.json(new ApiResponse(items, 'OK', meta as unknown as Record<string, unknown>));
});

export const platformMetrics = asyncHandler(async (_req: Request, res: Response) => {
  res.json(new ApiResponse(await adminService.metrics()));
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  const user = await adminService.updateUserRole(req.params.id, req.body.role);
  res.json(new ApiResponse(user, 'Role updated'));
});

export const setUserPlan = asyncHandler(async (req: Request, res: Response) => {
  const user = await adminService.setPlan(req.params.id, req.body.plan);
  res.json(new ApiResponse(user, 'Plan updated'));
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  await adminService.deleteUser(req.params.id);
  res.json(new ApiResponse(null, 'User deleted'));
});

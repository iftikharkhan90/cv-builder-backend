import { Router } from 'express';
import authRoutes from './auth.routes';
import resumeRoutes from './resume.routes';
import aiRoutes from './ai.routes';
import templateRoutes from './template.routes';
import adminRoutes from './admin.routes';
import { SUPPORTED_COUNTRIES, COUNTRY_CONFIGS } from '../shared/countryConfigs';
import { ApiResponse } from '../utils/ApiResponse';

/** API v1 router aggregator. Versioning in the path lets us evolve without breaking clients. */
const router = Router();

router.get('/health', (_req, res) => res.json(new ApiResponse({ status: 'ok', ts: Date.now() })));

// Country configs are static reference data — exposed so the SPA shares one source of truth.
router.get('/countries', (_req, res) =>
  res.json(new ApiResponse({ supported: SUPPORTED_COUNTRIES, configs: COUNTRY_CONFIGS })),
);

router.use('/auth', authRoutes);
router.use('/resumes', resumeRoutes);
router.use('/ai', aiRoutes);
router.use('/templates', templateRoutes);
router.use('/admin', adminRoutes);

export default router;

import { Router } from 'express';
import * as ctrl from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { aiLimiter } from '../middleware/rateLimit.middleware';
import {
  atsScoreSchema,
  enhanceBulletsSchema,
  generateSummarySchema,
} from '../validators/ai.validator';

const router = Router();

router.use(authenticate);

// Credit-consuming generative endpoints — auth + dedicated rate limiter.
router.post('/summary', aiLimiter, validate({ body: generateSummarySchema }), ctrl.generateSummary);
router.post('/bullets', aiLimiter, validate({ body: enhanceBulletsSchema }), ctrl.enhanceBullets);

// Free deterministic scoring (no provider call).
router.post('/ats-score', validate({ body: atsScoreSchema }), ctrl.scoreAts);

export default router;

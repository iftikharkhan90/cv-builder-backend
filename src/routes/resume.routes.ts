import { Router } from 'express';
import * as ctrl from '../controllers/resume.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createResumeSchema,
  idParamSchema,
  listResumeQuerySchema,
  scoreSchema,
  updateResumeSchema,
} from '../validators/resume.validator';

const router = Router();

// Every resume route requires authentication; ownership is enforced in the service.
router.use(authenticate);

router.get('/dashboard', ctrl.dashboard);
router.get('/', validate({ query: listResumeQuerySchema }), ctrl.listResumes);
router.post('/', validate({ body: createResumeSchema }), ctrl.createResume);
router.get('/:id', validate({ params: idParamSchema }), ctrl.getResume);
router.patch('/:id', validate({ params: idParamSchema, body: updateResumeSchema }), ctrl.updateResume);
router.delete('/:id', validate({ params: idParamSchema }), ctrl.deleteResume);
router.post('/:id/score', validate({ params: idParamSchema, body: scoreSchema }), ctrl.scoreResume);

export default router;

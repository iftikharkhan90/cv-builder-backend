import { Router } from 'express';
import * as ctrl from '../controllers/template.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';
import { UserRole } from '../types';

const router = Router();

// Public catalog (templates power the marketing/templates showcase too).
router.get('/', ctrl.listTemplates);

// Mutations are admin-only.
router.post('/', authenticate, authorize(UserRole.ADMIN), ctrl.createTemplate);

export default router;

import { Router } from 'express';
import * as ctrl from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validate.middleware';
import { idParamSchema } from '../validators/resume.validator';
import { UserRole } from '../types';

const router = Router();

// Whole router is gated: authenticated AND admin role.
router.use(authenticate, authorize(UserRole.ADMIN));

router.get('/metrics', ctrl.platformMetrics);
router.get('/users', ctrl.listUsers);
router.patch('/users/:id/role', validate({ params: idParamSchema }), ctrl.updateUserRole);
router.patch('/users/:id/plan', validate({ params: idParamSchema }), ctrl.setUserPlan);
router.delete('/users/:id', validate({ params: idParamSchema }), ctrl.deleteUser);

export default router;

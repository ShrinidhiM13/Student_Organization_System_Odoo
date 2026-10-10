import { Router } from 'express';
import { RolesController } from './roles.controller';
import { requireAuth } from '../../shared/middlewares/auth';
import { requirePresident } from '../../shared/middlewares/rbac';

const router = Router();
const controller = new RolesController();

// Only Club President can manage user roles and view user rosters
router.use(requireAuth);

router.get('/users', requirePresident, controller.listUsers);
router.post('/users', requirePresident, controller.createUser);
router.put('/users/:id', requirePresident, controller.updateUser);
router.delete('/users/:id', requirePresident, controller.deleteUser);
router.post('/change-role', requirePresident, controller.changeRole);
router.post('/assign', requirePresident, controller.changeRole);
router.post('/remove-role', requirePresident, controller.removeRole);
router.get('/history', requirePresident, controller.getRoleHistory);
router.post('/reset-password', requirePresident, controller.resetPassword);
router.get('/audit-logs', requirePresident, controller.getAuditLogs);

// President Rate Limiting Management
router.get('/rate-limit', requirePresident, controller.getRateLimitStatus);
router.post('/rate-limit/toggle', requirePresident, controller.toggleRateLimit);
router.get('/system/rate-limit', requirePresident, controller.getRateLimitStatus);
router.post('/system/rate-limit/toggle', requirePresident, controller.toggleRateLimit);

export default router;

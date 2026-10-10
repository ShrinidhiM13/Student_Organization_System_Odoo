import { Router } from 'express';
import { FundraisingController } from './fundraising.controller';
import { requireAuth, optionalAuth } from '../../shared/middlewares/auth';
import { requirePresident, requireRole } from '../../shared/middlewares/rbac';
import { Role } from '@prisma/client';

const router = Router();
const controller = new FundraisingController();

router.get('/', optionalAuth, controller.listCampaigns);
router.get('/:id', optionalAuth, controller.getCampaign);

router.use(requireAuth);

router.post('/', requirePresident, controller.createCampaign);
router.put('/:id', requirePresident, controller.updateCampaign);
router.post('/:id/cancel', requirePresident, controller.cancelCampaign);
router.delete('/:id', requirePresident, controller.deleteCampaign);
router.post('/:id/assign-head', requirePresident, controller.assignHead);

// Event Heads, Volunteers, and President can record table cash collections
router.post(
  '/:id/collections',
  requireRole(Role.PRESIDENT, Role.EVENT_HEAD, Role.VOLUNTEER),
  controller.recordCollection
);

export default router;


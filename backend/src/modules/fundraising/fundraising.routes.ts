import { Router } from 'express';
import { FundraisingController } from './fundraising.controller';
import { requireAuth, optionalAuth } from '../../shared/middlewares/auth';
import { requirePresident, requireRole } from '../../shared/middlewares/rbac';
import { Role } from '@prisma/client';

const router = Router();
const controller = new FundraisingController();

router.get('/', optionalAuth, controller.listCampaigns);
router.get('/:id', optionalAuth, controller.getCampaign);

// Get invoices for campaign / exhibition
router.get('/:id/invoices', optionalAuth, controller.listInvoices);

router.use(requireAuth);

router.post('/', requirePresident, controller.createCampaign);
router.put('/:id', requirePresident, controller.updateCampaign);
router.post('/:id/cancel', requirePresident, controller.cancelCampaign);
router.delete('/:id', requirePresident, controller.deleteCampaign);
router.post('/:id/assign-head', requirePresident, controller.assignHead);

// President assigning/removing fundraising crew members
router.get('/:id/volunteers', controller.listVolunteers);
router.post('/:id/volunteers', requirePresident, controller.assignVolunteer);
router.delete('/:id/volunteers/:userId', requirePresident, controller.removeVolunteer);

// Event Heads, Volunteers, and President can generate customer invoices for craft sales
router.post(
  '/:id/invoices',
  requireRole(Role.PRESIDENT, Role.EVENT_HEAD, Role.VOLUNTEER),
  controller.recordCollection
);

// Backward-compatible alias for cash collections
router.post(
  '/:id/collections',
  requireRole(Role.PRESIDENT, Role.EVENT_HEAD, Role.VOLUNTEER),
  controller.recordCollection
);

export default router;


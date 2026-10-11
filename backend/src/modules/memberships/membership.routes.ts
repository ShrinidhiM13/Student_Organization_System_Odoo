import { Router } from 'express';
import { MembershipController } from './membership.controller';
import { requireAuth, optionalAuth } from '../../shared/middlewares/auth';
import { requirePresident } from '../../shared/middlewares/rbac';

const router = Router();
const controller = new MembershipController();

// Public: View active plans
router.get('/plans', optionalAuth, controller.getPlans);

// Protected
router.use(requireAuth);

router.post('/plans', requirePresident, controller.createPlan);
router.patch('/plans/:id', requirePresident, controller.updatePlan);
router.put('/plans/:id', requirePresident, controller.updatePlan);

router.get('/my-membership', controller.getMyMembership);
router.get('/history', controller.getMyMembershipHistory);
router.get('/my-history', controller.getMyMembershipHistory);

router.post('/checkout', controller.createOrder);
router.post('/subscribe', controller.createOrder);
router.post('/verify-payment', controller.verifyPayment);

export default router;

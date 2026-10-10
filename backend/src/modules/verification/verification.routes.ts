import { Router } from 'express';
import { VerificationController } from './verification.controller';
import { requireAuth } from '../../shared/middlewares/auth';
import { requirePresident } from '../../shared/middlewares/rbac';

const router = Router();
const controller = new VerificationController();

router.use(requireAuth);

// Applicant endpoints
router.get('/my-status', controller.getMyStatus);
router.post('/student/submit', controller.submitStudent);
router.post('/volunteer/submit', controller.submitVolunteer);

// Admin review endpoints (Club President)
router.get('/pending', requirePresident, controller.listStudent);
router.get('/student/list', requirePresident, controller.listStudent);
router.post('/student/review', requirePresident, controller.reviewStudent);
router.post('/student/:id/review', requirePresident, controller.reviewStudent);

router.get('/volunteer/list', requirePresident, controller.listVolunteer);
router.get('/volunteer/pending', requirePresident, controller.listVolunteer);
router.post('/volunteer/review', requirePresident, controller.reviewVolunteer);
router.post('/volunteer/:id/review', requirePresident, controller.reviewVolunteer);

export default router;

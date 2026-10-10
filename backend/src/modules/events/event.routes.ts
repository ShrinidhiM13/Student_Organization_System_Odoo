import { Router } from 'express';
import { EventController } from './event.controller';
import { requireAuth, optionalAuth } from '../../shared/middlewares/auth';
import { requirePresident, requireEventHead } from '../../shared/middlewares/rbac';

const router = Router();
const controller = new EventController();

// Public / Discovery
router.get('/', optionalAuth, controller.listEvents);
router.get('/:id', optionalAuth, controller.getEvent);

// Protected routes
router.use(requireAuth);

// President creates events and assigns heads
router.post('/', requirePresident, controller.createEvent);
router.post('/:id/assign-head', requirePresident, controller.assignHead);

// President or Event Head updates event
router.patch('/:id', requireEventHead('id'), controller.updateEvent);

// Volunteer can join an event
router.post('/:id/volunteer', controller.volunteer);
router.post('/:id/volunteer-apply', controller.volunteer);

// Tasks management
router.get('/:id/tasks', controller.getTasks);
router.post('/:id/tasks', requireEventHead('id'), controller.createTask);
router.patch('/:id/tasks/:taskId/status', controller.updateTaskStatus);

// Participant roster with phone numbers for assigned Event Head & President
router.get('/:id/participants', requireEventHead('id'), controller.getParticipants);
router.get('/:id/attendees', requireEventHead('id'), controller.getParticipants);

export default router;

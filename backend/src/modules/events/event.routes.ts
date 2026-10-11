import { Router } from 'express';
import { EventController } from './event.controller';
import { requireAuth, optionalAuth } from '../../shared/middlewares/auth';
import { requirePresident, requireEventHead } from '../../shared/middlewares/rbac';

const router = Router();
const controller = new EventController();

// Public / Discovery
router.get('/', optionalAuth, controller.listEvents);
router.get('/eligible-heads', requireAuth, requirePresident, controller.getEligibleHeads);
router.get('/eligible-volunteers', requireAuth, requireEventHead('eventId'), controller.getEligibleVolunteers);
router.get('/:id/eligible-volunteers', requireAuth, requireEventHead('id'), controller.getEligibleVolunteers);
router.get('/:id', optionalAuth, controller.getEvent);

// Protected routes
router.use(requireAuth);

// President creates events and assigns heads
router.post('/', requirePresident, controller.createEvent);
router.post('/:id/assign-head', requirePresident, controller.assignHead);
router.post('/:id/cancel', requirePresident, controller.cancelEvent);
router.delete('/:id', requirePresident, controller.deleteEvent);

// President or Event Head updates event
router.patch('/:id', requireEventHead('id'), controller.updateEvent);
router.put('/:id', requireEventHead('id'), controller.updateEvent);

// Volunteer management
router.post('/:id/volunteers/assign', requireEventHead('id'), controller.assignVolunteer);
router.delete('/:id/volunteers/:userId', requireEventHead('id'), controller.removeVolunteer);
router.post('/:id/volunteer', controller.volunteer);
router.post('/:id/volunteer-apply', controller.volunteer);

// Tasks management
router.get('/:id/tasks', requireEventHead('id'), controller.getTasks);
router.post('/:id/tasks', requireEventHead('id'), controller.createTask);
router.put('/:id/tasks/:taskId', requireEventHead('id'), controller.updateTask);
router.patch('/:id/tasks/:taskId/status', requireEventHead('id'), controller.updateTaskStatus);
router.delete('/:id/tasks/:taskId', requireEventHead('id'), controller.deleteTask);

// Participant roster with phone numbers for assigned Event Head & President
router.get('/:id/participants', requireEventHead('id'), controller.getParticipants);
router.get('/:id/attendees', requireEventHead('id'), controller.getParticipants);

export default router;

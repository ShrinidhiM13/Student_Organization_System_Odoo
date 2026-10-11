import { Router } from 'express';
import { TicketingController } from './ticketing.controller';
import { requireAuth } from '../../shared/middlewares/auth';
import { requireRole } from '../../shared/middlewares/rbac';
import { Role } from '@prisma/client';

const router = Router();
const controller = new TicketingController();

router.use(requireAuth);

router.get('/my-tickets', controller.getMyTickets);
router.get('/my-bookings', controller.getMyTickets);
router.post('/book', controller.bookTicket);
router.post('/verify-payment', controller.verifyPayment);
router.post('/events/:eventId/waitlist', controller.joinWaitlist);
router.post('/waitlist/join', controller.joinWaitlist);
router.post('/bookings/:bookingId/cancel', controller.cancelBooking);

// QR Ticket check-in (Event Head, Volunteer, President)
router.post(
  '/check-in',
  requireRole(Role.PRESIDENT, Role.EVENT_HEAD, Role.VOLUNTEER),
  controller.checkIn
);

export default router;

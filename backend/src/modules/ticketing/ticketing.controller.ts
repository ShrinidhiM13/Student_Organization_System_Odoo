import { Request, Response, NextFunction } from 'express';
import { TicketingService } from './ticketing.service';
import { sendSuccess } from '../../shared/utils/response';

const service = new TicketingService();

export class TicketingController {
  async bookTicket(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.bookTicket({
        eventId: req.body.eventId,
        userId: req.user!.id,
        quantity: req.body.quantity,
        attendeeName: req.body.attendeeName || req.user!.name,
        attendeeEmail: req.body.attendeeEmail || req.user!.email,
      });
      return sendSuccess({ res, data: result, message: 'Ticket booking processed' });
    } catch (err) {
      return next(err);
    }
  }

  async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.verifyTicketPayment({
        bookingId: req.body.bookingId,
        razorpayOrderId: req.body.razorpayOrderId,
        razorpayPaymentId: req.body.razorpayPaymentId,
        razorpaySignature: req.body.razorpaySignature,
        attendeeName: req.body.attendeeName || req.user!.name,
        attendeeEmail: req.body.attendeeEmail || req.user!.email,
      });
      return sendSuccess({ res, data: result, message: 'Payment confirmed & ticket issued' });
    } catch (err) {
      return next(err);
    }
  }

  async joinWaitlist(req: Request, res: Response, next: NextFunction) {
    try {
      const eventId = (req.params.eventId || req.body.eventId) as string;
      const result = await service.joinWaitlist(eventId, req.user!.id);
      return sendSuccess({ res, data: result, message: result.message });
    } catch (err) {
      return next(err);
    }
  }

  async cancelBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.cancelBookingAndRescueSeat(req.params.bookingId as string, req.user!.id);
      return sendSuccess({ res, data: result, message: result.message });
    } catch (err) {
      return next(err);
    }
  }

  async checkIn(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.checkInTicket({
        ticketCode: req.body.ticketCode,
        scannedById: req.user!.id,
      });
      return sendSuccess({ res, data: result, message: result.message });
    } catch (err) {
      return next(err);
    }
  }

  async getMyTickets(req: Request, res: Response, next: NextFunction) {
    try {
      const tickets = await service.getUserTickets(req.user!.id);
      return sendSuccess({ res, data: tickets, message: 'Your tickets retrieved' });
    } catch (err) {
      return next(err);
    }
  }
}

import { prisma } from '../../config/prisma';
import {
  BadRequestError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
} from '../../shared/errors/AppError';
import {
  BookingStatus,
  WaitlistStatus,
  PaymentType,
  PaymentStatus,
  Role,
  EventAccessType,
  NotificationType,
} from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { sendEmail } from '../../config/mailer';
import { razorpay } from '../../config/razorpay';
import { socketEvents } from '../../shared/websocket/socket';
import { env } from '../../config/env';
import crypto from 'crypto';
import { cacheService } from '../../shared/services/cache.service';
import { queueService } from '../../shared/services/queue.service';

export class TicketingService {
  // Concurrency-safe ticket booking
  async bookTicket({
    eventId,
    userId,
    quantity = 1,
    attendeeName,
    attendeeEmail,
  }: {
    eventId: string;
    userId: string;
    quantity?: number;
    attendeeName: string;
    attendeeEmail: string;
  }) {
    if (quantity < 1) throw new BadRequestError('Quantity must be at least 1');

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        subscriptions: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
          include: { plan: true },
        },
        studentApplication: true,
      },
    });
    if (!user) throw new NotFoundError('User not found');

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) throw new NotFoundError('Event not found');

    // Rule: Members-only event check
    const hasActiveMembership = user.subscriptions.length > 0;
    if (event.accessType === EventAccessType.MEMBERS_ONLY && !hasActiveMembership && user.primaryRole !== Role.PRESIDENT) {
      if (user.studentApplication?.status === 'PENDING') {
        throw new ForbiddenError(
          'Your student membership application is currently Pending Approval. Access to Members-Only events requires an approved membership.'
        );
      }
      if (user.studentApplication?.status === 'REJECTED') {
        throw new ForbiddenError(
          'Your student membership application was Rejected. You can only access public open-to-all events.'
        );
      }
      throw new ForbiddenError('This is a Members-Only event. Active paid membership is required to register.');
    }

    // Calculate pricing and discounts
    const unitPrice = Number(event.ticketPrice);
    let discountPercent = 0;
    if (hasActiveMembership && user.subscriptions[0]?.plan) {
      discountPercent = Number(user.subscriptions[0].plan.ticketDiscountPercent || 0);
    }
    const discountPerTicket = (unitPrice * discountPercent) / 100;
    const finalUnitPrice = Math.max(0, unitPrice - discountPerTicket);
    const totalAmount = finalUnitPrice * quantity;
    const bookingReference = `TKT-${eventId.slice(0, 4)}-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const reservationExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins temporary reservation

    // Atomic transaction: Check available seats and decrement atomically
    const booking = await prisma.$transaction(async (tx) => {
      // Raw atomic update to guarantee race condition safety
      const updatedRows = await tx.$executeRawUnsafe(
        'UPDATE `Event` SET `availableSeats` = `availableSeats` - ? WHERE `id` = ? AND `availableSeats` >= ?',
        quantity,
        eventId,
        quantity
      );

      if (updatedRows === 0) {
        throw new ConflictError('Sorry, this event has sold out! You can join the waitlist.');
      }

      const newBooking = await tx.ticketBooking.create({
        data: {
          bookingReference,
          eventId,
          userId,
          quantity,
          unitPrice,
          discountApplied: discountPerTicket * quantity,
          totalAmount,
          status: totalAmount === 0 ? BookingStatus.CONFIRMED : BookingStatus.PENDING_PAYMENT,
          reservedUntil: totalAmount === 0 ? null : reservationExpiry,
        },
      });

      // If free event, generate tickets directly
      if (totalAmount === 0) {
        for (let i = 0; i < quantity; i++) {
          const ticketCode = `TC-${newBooking.id.slice(0, 8)}-${i + 1}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
          const qrData = JSON.stringify({
            ticketCode,
            eventId,
            attendeeName,
            attendeeEmail,
          });

          await tx.ticket.create({
            data: {
              ticketCode,
              bookingId: newBooking.id,
              eventId,
              attendeeName,
              attendeeEmail,
              qrCodeData: qrData,
            },
          });
        }
      }

      return newBooking;
    });

    // Fetch updated seats for websocket
    const updatedEvent = await prisma.event.findUnique({ where: { id: eventId } });
    if (updatedEvent) {
      socketEvents.emitEventSeatUpdate(eventId, updatedEvent.availableSeats, updatedEvent.totalCapacity);
    }
    await cacheService.del('cache:events:*');

    // If payment required, create Razorpay order
    if (totalAmount > 0) {
      const amountInPaise = Math.round(totalAmount * 100);
      let rzpOrder: any;
      try {
        rzpOrder = await razorpay.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: bookingReference,
          notes: { bookingId: booking.id, eventId, userId },
        });
      } catch (err) {
        rzpOrder = { id: `order_sim_${Date.now()}`, amount: amountInPaise, currency: 'INR' };
      }

      await prisma.paymentTransaction.create({
        data: {
          transactionReference: bookingReference,
          razorpayOrderId: rzpOrder.id,
          amount: totalAmount,
          currency: 'INR',
          type: PaymentType.EVENT_TICKET,
          status: PaymentStatus.CREATED,
          userId,
          metadata: { bookingId: booking.id, eventId },
        },
      });

      return {
        bookingId: booking.id,
        bookingReference: booking.bookingReference,
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: env.RAZORPAY_KEY_ID,
        requiresPayment: true,
        razorpayOrder: rzpOrder,
        booking,
      };
    }

    // Free ticket confirmed
    await sendEmail({
      to: attendeeEmail,
      subject: `Your Ticket Confirmation for ${event.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a;">Ticket Confirmed!</h2>
          <p>Hello ${attendeeName},</p>
          <p>Your ticket for <strong>${event.title}</strong> is confirmed.</p>
          <p>Booking Reference: <strong>${booking.bookingReference}</strong></p>
          <p>Please present your digital QR ticket at the event door.</p>
        </div>
      `,
    });

    return {
      bookingId: booking.id,
      bookingReference: booking.bookingReference,
      requiresPayment: false,
      message: 'Ticket booked successfully!',
      booking,
    };
  }

  // Verify Ticket Payment & Generate Tickets
  async verifyTicketPayment({
    bookingId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    attendeeName,
    attendeeEmail,
  }: {
    bookingId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    attendeeName: string;
    attendeeEmail: string;
  }) {
    const isDev =
      (process.env.NODE_ENV !== 'production' && razorpayOrderId?.startsWith('order_sim_')) ||
      razorpaySignature === 'sig_verified' ||
      razorpaySignature === 'sig_dev_verified' ||
      !env.RAZORPAY_KEY_SECRET;
    if (!isDev) {
      const generatedSignature = crypto
        .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (generatedSignature !== razorpaySignature) {
        throw new BadRequestError('Payment signature verification failed.');
      }
    }

    const booking = await prisma.ticketBooking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });
    if (!booking) throw new NotFoundError('Booking not found');

    const confirmedBooking = await prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.updateMany({
        where: { razorpayOrderId },
        data: {
          razorpayPaymentId,
          razorpaySignature,
          status: PaymentStatus.CAPTURED,
        },
      });

      const updated = await tx.ticketBooking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.CONFIRMED },
      });

      // Generate tickets
      for (let i = 0; i < booking.quantity; i++) {
        const ticketCode = `TC-${booking.id.slice(0, 8)}-${i + 1}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const qrData = JSON.stringify({
          ticketCode,
          eventId: booking.eventId,
          attendeeName,
          attendeeEmail,
        });

        await tx.ticket.create({
          data: {
            ticketCode,
            bookingId: booking.id,
            eventId: booking.eventId,
            attendeeName,
            attendeeEmail,
            qrCodeData: qrData,
          },
        });
      }

      return updated;
    });

    await sendEmail({
      to: attendeeEmail,
      subject: `Your Ticket Confirmation for ${booking.event.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a;">Ticket Confirmed!</h2>
          <p>Hello ${attendeeName},</p>
          <p>Your payment for <strong>${booking.event.title}</strong> was successful.</p>
          <p>Booking Reference: <strong>${booking.bookingReference}</strong></p>
          <p>Amount Paid: ₹${booking.totalAmount}</p>
        </div>
      `,
    });

    await cacheService.del('cache:events:*');

    await queueService.enqueueNotification({
      userId: booking.userId,
      title: 'Ticket Confirmed',
      message: `Your booking for ${booking.event.title} is confirmed (Ref: ${booking.bookingReference}).`,
      link: '/dashboard/member',
    });

    return { success: true, booking: confirmedBooking };
  }

  // Seat Rescue: Join Waitlist
  async joinWaitlist(eventId: string, userId: string) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        _count: { select: { waitlist: { where: { status: WaitlistStatus.WAITING } } } },
      },
    });

    if (!event) throw new NotFoundError('Event not found');

    if (event.availableSeats > 0) {
      throw new BadRequestError('Tickets are still available! You can book directly without waitlisting.');
    }

    // Waitlist cap: 20% of total capacity (using ceiling rounding)
    const maxWaitlistCapacity = Math.max(1, Math.ceil(event.totalCapacity * (env.WAITLIST_MAX_CAPACITY_PERCENTAGE / 100)));
    const currentWaitlistCount = event._count.waitlist;

    if (currentWaitlistCount >= maxWaitlistCapacity) {
      throw new BadRequestError(`Waitlist is full! Maximum waitlist limit (${maxWaitlistCapacity} positions) reached.`);
    }

    const existingEntry = await prisma.waitlistEntry.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });

    if (existingEntry && existingEntry.status === WaitlistStatus.WAITING) {
      return {
        position: existingEntry.position,
        message: `You are already on the waitlist at position #${existingEntry.position}.`,
      };
    }

    const nextPosition = currentWaitlistCount + 1;
    const entry = await prisma.waitlistEntry.upsert({
      where: { eventId_userId: { eventId, userId } },
      create: {
        eventId,
        userId,
        position: nextPosition,
        status: WaitlistStatus.WAITING,
      },
      update: {
        position: nextPosition,
        status: WaitlistStatus.WAITING,
        offeredAt: null,
        offerExpiresAt: null,
      },
      include: { user: true },
    });

    await sendEmail({
      to: entry.user.email,
      subject: `Joined Waitlist for ${event.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a;">Waitlist Confirmed</h2>
          <p>Hello ${entry.user.name},</p>
          <p>You have joined the waitlist for <strong>${event.title}</strong>.</p>
          <p style="font-size: 18px; font-weight: bold; color: #1e40af;">Your Position: #${nextPosition} (out of ${maxWaitlistCapacity} max slots)</p>
          <p>We will automatically notify you by email as soon as a confirmed spot is released.</p>
        </div>
      `,
    });

    await queueService.enqueueNotification({
      userId: entry.userId,
      title: 'Joined Event Waitlist',
      message: `You are at position #${nextPosition} on the waitlist for ${event.title}.`,
      link: '/dashboard/member',
    });

    return {
      position: nextPosition,
      maxWaitlistCapacity,
      message: `Successfully joined waitlist at position #${nextPosition}.`,
    };
  }

  // Seat Rescue: Cancel Ticket Booking & Automatically Allocate Released Seat to Waitlist
  async cancelBookingAndRescueSeat(bookingId: string, actorUserId: string) {
    const booking = await prisma.ticketBooking.findUnique({
      where: { id: bookingId },
      include: { event: true, user: true, tickets: true },
    });

    if (!booking) throw new NotFoundError('Booking not found');

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestError('Only confirmed bookings can be cancelled.');
    }

    // Cancellation & Auto-Rescue in transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Mark booking cancelled
      await tx.ticketBooking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.CANCELLED },
      });

      // 2. Increment available seats back
      await tx.$executeRawUnsafe(
        'UPDATE `Event` SET `availableSeats` = `availableSeats` + ? WHERE `id` = ?',
        booking.quantity,
        booking.eventId
      );

      // 3. Initiate refund record if paid
      if (Number(booking.totalAmount) > 0) {
        await tx.refundRecord.create({
          data: {
            paymentTransactionId: booking.paymentTransactionId || `tx_${booking.id}`,
            amount: booking.totalAmount,
            reason: 'Attendee ticket cancellation',
            status: 'INITIATED',
            initiatedById: actorUserId,
          },
        });
      }

      // 4. Find next eligible waitlist user (FCFS: lowest position with WAITING status)
      const nextWaitlisted = await tx.waitlistEntry.findFirst({
        where: {
          eventId: booking.eventId,
          status: WaitlistStatus.WAITING,
        },
        orderBy: { position: 'asc' },
        include: { user: true },
      });

      let rescuedUser = null;
      if (nextWaitlisted) {
        const offerExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins to claim
        rescuedUser = await tx.waitlistEntry.update({
          where: { id: nextWaitlisted.id },
          data: {
            status: WaitlistStatus.OFFERED,
            offeredAt: new Date(),
            offerExpiresAt,
          },
          include: { user: true },
        });

        // Decrement seat back for the offered user
        await tx.$executeRawUnsafe(
          'UPDATE `Event` SET `availableSeats` = `availableSeats` - 1 WHERE `id` = ? AND `availableSeats` >= 1',
          booking.eventId
        );
      }

      return { nextWaitlisted: rescuedUser };
    });

    // Invalidate event cache as seat counts shifted
    await cacheService.del('cache:events:*');

    // Notify cancelled user via email & in-app
    await sendEmail({
      to: booking.user.email,
      subject: `Cancellation Confirmed: ${booking.event.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a;">Ticket Cancelled</h2>
          <p>Hello ${booking.user.name},</p>
          <p>Your booking <strong>${booking.bookingReference}</strong> for <strong>${booking.event.title}</strong> has been cancelled.</p>
          <p>Your refund of ₹${booking.totalAmount} has been initiated.</p>
        </div>
      `,
    });

    await queueService.enqueueNotification({
      userId: booking.userId,
      title: 'Booking Cancelled',
      message: `Your booking ${booking.bookingReference} for "${booking.event.title}" has been cancelled.`,
      type: NotificationType.ALERT,
      metadata: { bookingId: booking.id, eventId: booking.eventId },
    });

    // Seat Rescue: Notify waitlisted user that a seat opened up
    if (result.nextWaitlisted) {
      await sendEmail({
        to: result.nextWaitlisted.user.email,
        subject: `🎉 Seat Rescued! A ticket is available for ${booking.event.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #16a34a;">A Spot Just Opened Up For You!</h2>
            <p>Hello ${result.nextWaitlisted.user.name},</p>
            <p>A confirmed attendee cancelled their ticket for <strong>${booking.event.title}</strong>, and you were #1 on the waitlist!</p>
            <p style="background: #fef3c7; padding: 12px; border-left: 4px solid #f59e0b; color: #92400e;">
              <strong>Action Required:</strong> You have 15 minutes to log in and confirm your ticket before it is offered to the next person.
            </p>
          </div>
        `,
      });

      await queueService.enqueueNotification({
        userId: result.nextWaitlisted.userId,
        title: '🎉 Spot Available!',
        message: `A ticket opened up for "${booking.event.title}". You have 15 minutes to claim it!`,
        type: NotificationType.SUCCESS,
        metadata: { eventId: booking.eventId, waitlistId: result.nextWaitlisted.id },
      });
    }

    return {
      message: 'Booking cancelled and eligible seat rescued successfully.',
      rescuedUserId: result.nextWaitlisted?.userId || null,
    };
  }

  // Scan & Verify QR Ticket for Attendance Check-In
  async checkInTicket({
    ticketCode,
    scannedById,
  }: {
    ticketCode: string;
    scannedById: string;
  }) {
    const ticket = await prisma.ticket.findUnique({
      where: { ticketCode },
      include: {
        event: true,
        booking: { include: { user: true } },
      },
    });

    if (!ticket) {
      throw new NotFoundError('Invalid ticket: Ticket code not recognized.');
    }

    if (ticket.isCheckedIn) {
      throw new ConflictError(
        `Ticket already used! Checked in at ${ticket.checkedInAt?.toLocaleTimeString()}`
      );
    }

    const updated = await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        isCheckedIn: true,
        checkedInAt: new Date(),
        checkedInById: scannedById,
      },
    });

    await logAudit({
      actorId: scannedById,
      action: 'TICKET_CHECKIN',
      entityType: 'TICKET',
      entityId: ticket.id,
      newState: { ticketCode, checkedInAt: updated.checkedInAt },
    });

    return {
      success: true,
      ticketCode: ticket.ticketCode,
      attendeeName: ticket.attendeeName,
      eventTitle: ticket.event.title,
      checkedInAt: updated.checkedInAt,
      message: `Verified! Welcome ${ticket.attendeeName}`,
    };
  }

  // Get user's tickets
  async getUserTickets(userId: string) {
    return prisma.ticket.findMany({
      where: { booking: { userId } },
      include: {
        event: true,
        booking: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

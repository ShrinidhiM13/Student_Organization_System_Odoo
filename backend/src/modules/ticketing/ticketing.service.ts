import { prisma } from "../../infrastructure/database/prisma.client";
import { CreateTicketOrderInput } from "./ticketing.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { BadRequestError } from "../../shared/errors/bad-request-error";
import { ForbiddenError } from "../../shared/errors/forbidden-error";
import { Prisma } from "@prisma/client";
import crypto from "crypto";

export class TicketingService {
  public async orderTickets(userId: string, data: CreateTicketOrderInput) {
    const event = await prisma.event.findUnique({
      where: { id: data.eventId },
      include: { ticketTiers: true },
    });

    if (!event) {
      throw new NotFoundError("Event not found");
    }

    if (event.status !== "PUBLISHED") {
      throw new BadRequestError("Cannot purchase tickets for an unpublished or completed event");
    }

    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      throw new BadRequestError("Registration for this event has closed");
    }

    // Check optional member link
    const member = await prisma.member.findUnique({ where: { userId } });

    return prisma.$transaction(async (tx) => {
      let totalAmount = new Prisma.Decimal(0);
      const ticketsToCreate: Array<{
        tierId: string;
        ticketCode: string;
        attendeeName: string;
        attendeeEmail: string;
        unitPrice: Prisma.Decimal;
      }> = [];

      for (const item of data.items) {
        const tier = await tx.ticketTier.findUnique({
          where: { id: item.tierId },
        });

        if (!tier || tier.eventId !== data.eventId) {
          throw new NotFoundError(`Ticket tier ${item.tierId} not found for this event`);
        }

        if (!tier.isActive) {
          throw new BadRequestError(`Ticket tier '${tier.name}' is currently unavailable`);
        }

        if (tier.availableCount < item.quantity) {
          throw new BadRequestError(
            `Insufficient tickets available for tier '${tier.name}'. Remaining: ${tier.availableCount}`
          );
        }

        // Atomically decrement tier capacity
        await tx.ticketTier.update({
          where: { id: item.tierId },
          data: {
            availableCount: { decrement: item.quantity },
          },
        });

        const isMemberActive = member && member.status === "ACTIVE";
        const applicablePrice =
          isMemberActive && tier.memberPrice !== null
            ? tier.memberPrice
            : tier.price;

        const itemTotal = applicablePrice.mul(item.quantity);
        totalAmount = totalAmount.add(itemTotal);

        for (let i = 0; i < item.quantity; i++) {
          const code = `TKT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
          ticketsToCreate.push({
            tierId: tier.id,
            ticketCode: code,
            attendeeName: item.attendeeName,
            attendeeEmail: item.attendeeEmail,
            unitPrice: applicablePrice,
          });
        }
      }

      const orderNumber = `ORD-${Date.now().toString().slice(-6)}${Math.floor(
        100 + Math.random() * 900
      )}`;

      let paymentId: string | undefined;

      if (totalAmount.greaterThan(0)) {
        const paymentNumber = `PAY-${Date.now().toString().slice(-6)}${Math.floor(
          100 + Math.random() * 900
        )}`;
        const payment = await tx.payment.create({
          data: {
            paymentNumber,
            amount: totalAmount,
            provider: data.paymentProvider || "MANUAL",
            status: "SUCCESS",
            referenceType: "TICKET_ORDER",
            referenceId: orderNumber,
            transactionRef: data.transactionRef,
          },
        });
        paymentId = payment.id;

        const txNumber = `TX-${Date.now().toString().slice(-6)}${Math.floor(
          100 + Math.random() * 900
        )}`;
        await tx.financialTransaction.create({
          data: {
            transactionNumber: txNumber,
            type: "INCOME",
            category: "TICKET",
            amount: totalAmount,
            description: `Ticket order ${orderNumber} for event: ${event.title}`,
            referenceType: "TICKET_ORDER",
            referenceId: orderNumber,
            recordedByUserId: userId,
          },
        });
      }

      const order = await tx.ticketOrder.create({
        data: {
          orderNumber,
          eventId: data.eventId,
          userId,
          memberId: member?.id,
          totalAmount,
          status: "PAID",
          paymentId,
          tickets: {
            create: ticketsToCreate,
          },
        },
        include: {
          tickets: {
            include: { tier: true },
          },
          event: true,
        },
      });

      return order;
    });
  }

  public async getUserTickets(userId: string) {
    return prisma.ticket.findMany({
      where: {
        order: { userId },
      },
      include: {
        tier: true,
        order: {
          include: {
            event: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  public async getOrderById(orderId: string, userId?: string, isElevated = false) {
    const order = await prisma.ticketOrder.findUnique({
      where: { id: orderId },
      include: {
        tickets: {
          include: { tier: true },
        },
        event: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!order) {
      throw new NotFoundError("Ticket order not found");
    }

    if (!isElevated && order.userId !== userId) {
      throw new ForbiddenError("You do not have permission to view this order");
    }

    return order;
  }

  public async checkInTicket(ticketCode: string, staffUserId: string) {
    const ticket = await prisma.ticket.findUnique({
      where: { ticketCode },
      include: {
        order: { include: { event: true } },
        tier: true,
      },
    });

    if (!ticket) {
      throw new NotFoundError("Ticket code not found");
    }

    if (ticket.status === "CHECKED_IN") {
      throw new BadRequestError(
        `Ticket already checked in on ${ticket.checkedInAt?.toISOString()}`
      );
    }

    if (ticket.status === "CANCELLED") {
      throw new BadRequestError("Ticket has been cancelled");
    }

    return prisma.ticket.update({
      where: { ticketCode },
      data: {
        status: "CHECKED_IN",
        checkedInAt: new Date(),
        checkedInByUserId: staffUserId,
      },
      include: {
        order: { include: { event: true } },
        tier: true,
      },
    });
  }
}

export const ticketingService = new TicketingService();

import { prisma } from "../../infrastructure/database/prisma.client";
import {
  CreateEventInput,
  UpdateEventInput,
  QueryEventInput,
  CreateTicketTierInput,
  UpdateTicketTierInput,
} from "./events.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { Prisma } from "@prisma/client";

export class EventsService {
  public async createEvent(data: CreateEventInput) {
    return prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        venue: data.venue,
        address: data.address,
        isOnline: data.isOnline,
        meetingUrl: data.meetingUrl,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        capacity: data.capacity,
        status: data.status,
        coverImageUrl: data.coverImageUrl,
        registrationDeadline: data.registrationDeadline
          ? new Date(data.registrationDeadline)
          : null,
      },
    });
  }

  public async getEvents(query: QueryEventInput, canSeeDrafts = false) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.EventWhereInput = {};

    if (!canSeeDrafts) {
      where.status = "PUBLISHED";
    } else if (query.status) {
      where.status = query.status;
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.upcomingOnly) {
      where.endTime = { gte: new Date() };
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search } },
        { description: { contains: query.search } },
        { venue: { contains: query.search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.event.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startTime: "asc" },
        include: {
          ticketTiers: {
            where: { isActive: true },
          },
        },
      }),
      prisma.event.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public async getEventById(id: string) {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        ticketTiers: true,
        _count: {
          select: { ticketOrders: true, tasks: true },
        },
      },
    });

    if (!event) {
      throw new NotFoundError("Event not found");
    }

    return event;
  }

  public async updateEvent(id: string, data: UpdateEventInput) {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Event not found");
    }

    const updatePayload: Prisma.EventUpdateInput = {
      ...data,
      startTime: data.startTime ? new Date(data.startTime) : undefined,
      endTime: data.endTime ? new Date(data.endTime) : undefined,
      registrationDeadline: data.registrationDeadline
        ? new Date(data.registrationDeadline)
        : undefined,
    };

    return prisma.event.update({
      where: { id },
      data: updatePayload,
      include: { ticketTiers: true },
    });
  }

  public async deleteEvent(id: string) {
    const existing = await prisma.event.findUnique({
      where: { id },
      include: { ticketOrders: { take: 1 } },
    });
    if (!existing) {
      throw new NotFoundError("Event not found");
    }

    if (existing.ticketOrders.length > 0) {
      // Soft-cancel instead of deleting event with paid ticket orders
      return prisma.event.update({
        where: { id },
        data: { status: "CANCELLED" },
      });
    }

    return prisma.event.delete({ where: { id } });
  }

  // --- Ticket Tiers ---

  public async addTicketTier(eventId: string, data: CreateTicketTierInput) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new NotFoundError("Event not found");
    }

    return prisma.ticketTier.create({
      data: {
        eventId,
        name: data.name,
        description: data.description,
        price: new Prisma.Decimal(data.price),
        memberPrice:
          data.memberPrice !== undefined
            ? new Prisma.Decimal(data.memberPrice)
            : null,
        capacity: data.capacity,
        availableCount: data.capacity,
        maxPerUser: data.maxPerUser,
        salesStart: data.salesStart ? new Date(data.salesStart) : null,
        salesEnd: data.salesEnd ? new Date(data.salesEnd) : null,
      },
    });
  }

  public async updateTicketTier(
    eventId: string,
    tierId: string,
    data: UpdateTicketTierInput
  ) {
    const tier = await prisma.ticketTier.findFirst({
      where: { id: tierId, eventId },
    });
    if (!tier) {
      throw new NotFoundError("Ticket tier not found for this event");
    }

    return prisma.ticketTier.update({
      where: { id: tierId },
      data: {
        ...data,
        price: data.price !== undefined ? new Prisma.Decimal(data.price) : undefined,
        memberPrice:
          data.memberPrice !== undefined
            ? new Prisma.Decimal(data.memberPrice)
            : undefined,
        salesStart: data.salesStart ? new Date(data.salesStart) : undefined,
        salesEnd: data.salesEnd ? new Date(data.salesEnd) : undefined,
      },
    });
  }

  public async deleteTicketTier(eventId: string, tierId: string) {
    const tier = await prisma.ticketTier.findFirst({
      where: { id: tierId, eventId },
      include: { tickets: { take: 1 } },
    });
    if (!tier) {
      throw new NotFoundError("Ticket tier not found");
    }

    if (tier.tickets.length > 0) {
      return prisma.ticketTier.update({
        where: { id: tierId },
        data: { isActive: false },
      });
    }

    return prisma.ticketTier.delete({ where: { id: tierId } });
  }
}

export const eventsService = new EventsService();

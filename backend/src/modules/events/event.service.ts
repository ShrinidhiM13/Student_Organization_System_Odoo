import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError, ForbiddenError } from '../../shared/errors/AppError';
import { EventAccessType, EventStatus, Role, TaskPriority, TaskStatus, AssignmentStatus } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { socketEvents } from '../../shared/websocket/socket';
import { cacheService } from '../../shared/services/cache.service';
import { queueService } from '../../shared/services/queue.service';

export class EventService {
  async listEvents(filters?: {
    accessType?: EventAccessType;
    status?: EventStatus;
    search?: string;
    isArchived?: boolean;
  }) {
    const cacheKey = `cache:events:list:${filters?.status || 'all'}:${filters?.accessType || 'all'}:${filters?.search ? encodeURIComponent(filters.search) : ''}:${filters?.isArchived ? '1' : '0'}`;

    return cacheService.remember(cacheKey, 180, async () => {
      const where: any = {
        isArchived: filters?.isArchived ?? false,
      };
      if (filters?.status) where.status = filters.status;
      if (filters?.accessType) where.accessType = filters.accessType;
      if (filters?.search) {
        where.OR = [
          { title: { contains: filters.search } },
          { description: { contains: filters.search } },
        ];
      }

      return prisma.event.findMany({
        where,
        include: {
          assignedHeads: {
            include: { user: { select: { id: true, name: true, email: true, phone: true } } },
          },
          sponsors: true,
          _count: {
            select: {
              tickets: true,
              waitlist: { where: { status: 'WAITING' } },
              assignedVolunteers: true,
            },
          },
        },
        orderBy: { startDate: 'asc' },
      });
    });
  }

  async getEventById(eventId: string) {
    const cacheKey = `cache:events:detail:${eventId}`;

    return cacheService.remember(cacheKey, 180, async () => {
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: {
          assignedHeads: {
            include: { user: { select: { id: true, name: true, email: true, phone: true } } },
          },
          assignedVolunteers: {
            include: { user: { select: { id: true, name: true, email: true, phone: true } } },
          },
          tasks: {
            include: {
              assignedTo: { select: { id: true, name: true, email: true } },
              createdBy: { select: { id: true, name: true } },
            },
            orderBy: { createdAt: 'desc' },
          },
          sponsors: true,
          _count: {
            select: {
              tickets: true,
              waitlist: { where: { status: 'WAITING' } },
            },
          },
        },
      });

      if (!event) throw new NotFoundError('Event not found');
      return event;
    });
  }

  async createEvent(
    data: {
      title: string;
      description: string;
      imageUrl?: string;
      location: string;
      startDate: Date;
      endDate: Date;
      accessType: EventAccessType;
      ticketPrice: number;
      totalCapacity: number;
      maxVolunteers?: number;
      headUserIds?: string[];
    },
    createdById: string
  ) {
    const event = await prisma.$transaction(async (tx) => {
      const ev = await tx.event.create({
        data: {
          title: data.title,
          description: data.description,
          imageUrl: data.imageUrl,
          location: data.location,
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
          accessType: data.accessType,
          ticketPrice: data.ticketPrice,
          totalCapacity: data.totalCapacity,
          availableSeats: data.totalCapacity,
          maxVolunteers: data.maxVolunteers || 10,
          status: EventStatus.PUBLISHED,
          createdById,
        },
      });

      // Assign Event Heads if provided
      if (data.headUserIds && data.headUserIds.length > 0) {
        for (const userId of data.headUserIds) {
          await tx.eventHeadAssignment.create({
            data: {
              eventId: ev.id,
              userId,
              assignedById: createdById,
            },
          });

          // Ensure user has EVENT_HEAD role assignment
          await tx.roleAssignment.upsert({
            where: { id: `eventhead-${userId}-${ev.id}` },
            create: {
              id: `eventhead-${userId}-${ev.id}`,
              userId,
              role: Role.EVENT_HEAD,
              scope: `EVENT:${ev.id}`,
              assignedById: createdById,
              reason: `Assigned head for event: ${ev.title}`,
              isActive: true,
            },
            update: { isActive: true },
          });
        }
      }

      return ev;
    });

    await logAudit({
      actorId: createdById,
      action: 'CREATE_EVENT',
      entityType: 'EVENT',
      entityId: event.id,
      newState: { title: event.title, totalCapacity: event.totalCapacity },
    });

    await cacheService.del('cache:events:*');
    socketEvents.emitDashboardRefresh('events');
    return event;
  }

  async updateEvent(
    eventId: string,
    data: Partial<{
      title: string;
      description: string;
      imageUrl?: string;
      location: string;
      startDate: Date;
      endDate: Date;
      accessType: EventAccessType;
      ticketPrice: number;
      totalCapacity: number;
      maxVolunteers: number;
      status: EventStatus;
    }>,
    userId: string
  ) {
    const updated = await prisma.event.update({
      where: { id: eventId },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description && { description: data.description }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
        ...(data.location && { location: data.location }),
        ...(data.accessType && { accessType: data.accessType }),
        ...(data.ticketPrice !== undefined && { ticketPrice: Number(data.ticketPrice) }),
        ...(data.totalCapacity !== undefined && { totalCapacity: Number(data.totalCapacity) }),
        ...(data.maxVolunteers !== undefined && { maxVolunteers: Number(data.maxVolunteers) }),
        ...(data.status && { status: data.status }),
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
    });

    await logAudit({
      actorId: userId,
      action: 'UPDATE_EVENT',
      entityType: 'EVENT',
      entityId: eventId,
      newState: data,
    });

    await cacheService.del('cache:events:*');
    return updated;
  }


  // Assign Event Head
  async assignEventHead(eventId: string, targetUserId: string, assignedById: string) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundError('Event not found');

    const assignment = await prisma.eventHeadAssignment.upsert({
      where: { eventId_userId: { eventId, userId: targetUserId } },
      create: { eventId, userId: targetUserId, assignedById },
      update: { assignedById, assignedAt: new Date() },
    });

    await prisma.roleAssignment.upsert({
      where: { id: `eventhead-${targetUserId}-${eventId}` },
      create: {
        id: `eventhead-${targetUserId}-${eventId}`,
        userId: targetUserId,
        role: Role.EVENT_HEAD,
        scope: `EVENT:${eventId}`,
        assignedById,
        reason: `Assigned as Event Head for ${event.title}`,
        isActive: true,
      },
      update: { isActive: true },
    });

    await logAudit({
      actorId: assignedById,
      action: 'ASSIGN_EVENT_HEAD',
      entityType: 'EVENT',
      entityId: eventId,
      newState: { targetUserId },
    });

    await queueService.enqueueNotification({
      userId: targetUserId,
      title: 'Event Head Assignment',
      message: `You were assigned as Event Head for ${event.title}`,
      link: `/dashboard/event-head`,
    });

    await cacheService.del('cache:events:*');
    return assignment;
  }

  // Volunteer for Event
  async volunteerForEvent(eventId: string, userId: string) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        _count: { select: { assignedVolunteers: true } },
      },
    });

    if (!event) throw new NotFoundError('Event not found');

    if (event._count.assignedVolunteers >= event.maxVolunteers) {
      throw new BadRequestError('Volunteer slots for this event are currently full.');
    }

    const assignment = await prisma.eventVolunteerAssignment.upsert({
      where: { eventId_userId: { eventId, userId } },
      create: {
        eventId,
        userId,
        roleTitle: 'General Event Support',
        status: AssignmentStatus.ASSIGNED,
        assignedById: userId,
      },
      update: { status: AssignmentStatus.ASSIGNED },
    });

    return assignment;
  }

  // Create Task for volunteers
  async createTask(
    eventId: string,
    data: {
      title: string;
      description?: string;
      priority?: TaskPriority;
      deadline?: Date;
      assignedToId?: string;
    },
    createdById: string
  ) {
    const task = await prisma.eventTask.create({
      data: {
        eventId,
        title: data.title,
        description: data.description,
        priority: data.priority || TaskPriority.MEDIUM,
        deadline: data.deadline ? new Date(data.deadline) : undefined,
        assignedToId: data.assignedToId,
        createdById,
        status: TaskStatus.TODO,
      },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });

    socketEvents.emitTaskStatusUpdate(eventId, task.id, task.status);
    return task;
  }

  // Get Tasks for Event
  async getEventTasks(eventId: string) {
    return prisma.eventTask.findMany({
      where: { eventId },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Update Task Status
  async updateTaskStatus(taskId: string, status: TaskStatus) {
    const task = await prisma.eventTask.update({
      where: { id: taskId },
      data: { status },
    });
    socketEvents.emitTaskStatusUpdate(task.eventId, task.id, status);
    return task;
  }

  // Update Task details
  async updateTask(
    taskId: string,
    data: {
      title?: string;
      description?: string;
      priority?: TaskPriority;
      deadline?: Date;
      assignedToId?: string;
      status?: TaskStatus;
    }
  ) {
    const task = await prisma.eventTask.update({
      where: { id: taskId },
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        deadline: data.deadline ? new Date(data.deadline) : undefined,
        assignedToId: data.assignedToId,
        status: data.status,
      },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });
    if (data.status) {
      socketEvents.emitTaskStatusUpdate(task.eventId, task.id, data.status);
    }
    return task;
  }

  // Delete Task
  async deleteTask(taskId: string) {
    const task = await prisma.eventTask.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task not found');
    await prisma.eventTask.delete({ where: { id: taskId } });
    return { success: true, message: 'Event task deleted successfully' };
  }

  // List participants for an assigned event (with direct phone numbers for Event Head)
  async getEventParticipants(eventId: string) {
    const tickets = await prisma.ticket.findMany({
      where: { eventId },
      include: {
        booking: {
          include: {
            user: { select: { id: true, name: true, email: true, phone: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return tickets.map((t) => ({
      ticketId: t.id,
      ticketCode: t.ticketCode,
      attendeeName: t.attendeeName,
      attendeeEmail: t.attendeeEmail,
      phone: t.booking.user.phone || 'N/A',
      isCheckedIn: t.isCheckedIn,
      checkedInAt: t.checkedInAt,
      bookingReference: t.booking.bookingReference,
      totalAmount: t.booking.totalAmount,
    }));
  }

  // Cancel Event (Retains historical records, bookings, and financial ledger)
  async cancelEvent(eventId: string, adminId: string, reason?: string) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundError('Event not found');

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: { status: EventStatus.CANCELLED },
    });

    await logAudit({
      actorId: adminId,
      action: 'CANCEL_EVENT',
      entityType: 'EVENT',
      entityId: eventId,
      previousState: { status: event.status },
      newState: { status: EventStatus.CANCELLED },
      reason: reason || 'Event cancelled by Club President. Historical audit and bookings preserved.',
    });

    await cacheService.del('cache:events:*');
    return {
      event: updated,
      message: 'Event marked as CANCELLED. Historical details and ticket ledger preserved.',
    };
  }

  // Soft-Delete / Archive Event
  async deleteEvent(eventId: string, adminId: string) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundError('Event not found');

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: { isArchived: true },
    });

    await logAudit({
      actorId: adminId,
      action: 'DELETE_EVENT',
      entityType: 'EVENT',
      entityId: eventId,
      reason: 'Event archived / soft-deleted by Club President.',
    });

    await cacheService.del('cache:events:*');
    return {
      event: updated,
      message: 'Event archived successfully. Historical reporting data preserved.',
    };
  }

  // Assign Volunteer to Event (President / Event Head)
  async assignVolunteer(eventId: string, targetUserId: string, roleTitle: string, adminId: string) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundError('Event not found');

    const assignment = await prisma.eventVolunteerAssignment.upsert({
      where: { eventId_userId: { eventId, userId: targetUserId } },
      create: {
        eventId,
        userId: targetUserId,
        roleTitle: roleTitle || 'Event Organizing Crew',
        status: AssignmentStatus.ASSIGNED,
        assignedById: adminId,
      },
      update: {
        roleTitle: roleTitle || 'Event Organizing Crew',
        status: AssignmentStatus.ASSIGNED,
        assignedById: adminId,
      },
    });

    await logAudit({
      actorId: adminId,
      action: 'ASSIGN_VOLUNTEER',
      entityType: 'EVENT',
      entityId: eventId,
      newState: { targetUserId, roleTitle },
    });

    return assignment;
  }

  // Remove Volunteer from Event
  async removeVolunteer(eventId: string, targetUserId: string, adminId: string) {
    await prisma.eventVolunteerAssignment.deleteMany({
      where: { eventId, userId: targetUserId },
    });

    await logAudit({
      actorId: adminId,
      action: 'REMOVE_VOLUNTEER',
      entityType: 'EVENT',
      entityId: eventId,
      newState: { targetUserId },
      reason: 'Volunteer removed from event roster',
    });

    return { message: 'Volunteer removed from event successfully' };
  }

  // Eligible heads (Active users with EVENT_HEAD, MEMBER, or PRESIDENT roles)
  async getEligibleHeads() {
    return prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        OR: [
          { primaryRole: { in: [Role.EVENT_HEAD, Role.MEMBER, Role.PRESIDENT] } },
          { roleAssignments: { some: { role: { in: [Role.EVENT_HEAD, Role.MEMBER, Role.PRESIDENT] }, isActive: true } } },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        primaryRole: true,
        phone: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  // Eligible volunteers (Active users with VOLUNTEER or MEMBER roles)
  async getEligibleVolunteers(eventId?: string) {
    return prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        OR: [
          { primaryRole: { in: [Role.VOLUNTEER, Role.MEMBER] } },
          { roleAssignments: { some: { role: { in: [Role.VOLUNTEER, Role.MEMBER] }, isActive: true } } },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        primaryRole: true,
        phone: true,
      },
      orderBy: { name: 'asc' },
    });
  }
}

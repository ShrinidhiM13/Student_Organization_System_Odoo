import { prisma } from "../../infrastructure/database/prisma.client";
import { CreateTaskInput, UpdateTaskInput, QueryTaskInput } from "./tasks.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { Prisma } from "@prisma/client";

export class TasksService {
  public async createTask(data: CreateTaskInput) {
    if (data.eventId) {
      const event = await prisma.event.findUnique({ where: { id: data.eventId } });
      if (!event) {
        throw new NotFoundError("Event not found");
      }
    }

    if (data.fundraiserId) {
      const fundraiser = await prisma.fundraiser.findUnique({
        where: { id: data.fundraiserId },
      });
      if (!fundraiser) {
        throw new NotFoundError("Fundraiser not found");
      }
    }

    if (data.assignedToUserId) {
      const user = await prisma.user.findUnique({ where: { id: data.assignedToUserId } });
      if (!user) {
        throw new NotFoundError("Assignee user not found");
      }
    }

    return prisma.volunteerTask.create({
      data: {
        title: data.title,
        description: data.description,
        eventId: data.eventId,
        fundraiserId: data.fundraiserId,
        assignedToUserId: data.assignedToUserId,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        status: "TODO",
      },
      include: {
        event: { select: { id: true, title: true } },
        fundraiser: { select: { id: true, title: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });
  }

  public async getTasks(query: QueryTaskInput) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.VolunteerTaskWhereInput = {};

    if (query.eventId) {
      where.eventId = query.eventId;
    }

    if (query.fundraiserId) {
      where.fundraiserId = query.fundraiserId;
    }

    if (query.assignedToUserId) {
      where.assignedToUserId = query.assignedToUserId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.priority) {
      where.priority = query.priority;
    }

    const [items, total] = await Promise.all([
      prisma.volunteerTask.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          event: { select: { id: true, title: true } },
          assignedTo: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.volunteerTask.count({ where }),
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

  public async getTaskById(id: string) {
    const task = await prisma.volunteerTask.findUnique({
      where: { id },
      include: {
        event: { select: { id: true, title: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });

    if (!task) {
      throw new NotFoundError("Volunteer task not found");
    }

    return task;
  }

  public async updateTask(id: string, data: UpdateTaskInput) {
    const existing = await prisma.volunteerTask.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Volunteer task not found");
    }

    return prisma.volunteerTask.update({
      where: { id },
      data: {
        ...data,
        dueDate:
          data.dueDate !== undefined
            ? data.dueDate
              ? new Date(data.dueDate)
              : null
            : undefined,
      },
      include: {
        event: { select: { id: true, title: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });
  }

  public async deleteTask(id: string) {
    const existing = await prisma.volunteerTask.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Volunteer task not found");
    }

    return prisma.volunteerTask.delete({ where: { id } });
  }
}

export const tasksService = new TasksService();

import { Request, Response, NextFunction } from 'express';
import { EventService } from './event.service';
import { sendSuccess } from '../../shared/utils/response';
import { EventAccessType, EventStatus } from '@prisma/client';

const service = new EventService();

export class EventController {
  async listEvents(req: Request, res: Response, next: NextFunction) {
    try {
      const accessType = req.query.accessType as EventAccessType | undefined;
      const status = req.query.status as EventStatus | undefined;
      const search = req.query.search as string | undefined;
      const events = await service.listEvents({ accessType, status, search });
      return sendSuccess({ res, data: events, message: 'Events retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await service.getEventById(req.params.id as string);
      return sendSuccess({ res, data: event, message: 'Event details retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await service.createEvent(req.body, req.user!.id);
      return sendSuccess({ res, statusCode: 201, data: event, message: 'Event created successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async updateEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await service.updateEvent(req.params.id as string, req.body, req.user!.id);
      return sendSuccess({ res, data: event, message: 'Event updated successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async assignHead(req: Request, res: Response, next: NextFunction) {
    try {
      const assignment = await service.assignEventHead(
        req.params.id as string,
        req.body.targetUserId || req.body.userId || req.body.headUserId,
        req.user!.id
      );
      return sendSuccess({ res, data: assignment, message: 'Event Head assigned' });
    } catch (err) {
      return next(err);
    }
  }

  async volunteer(req: Request, res: Response, next: NextFunction) {
    try {
      const assignment = await service.volunteerForEvent(req.params.id as string, req.user!.id);
      return sendSuccess({ res, data: assignment, message: 'Volunteered for event successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await service.createTask(req.params.id as string, req.body, req.user!.id);
      return sendSuccess({ res, statusCode: 201, data: task, message: 'Task created' });
    } catch (err) {
      return next(err);
    }
  }

  async getTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const tasks = await service.getEventTasks(req.params.id as string);
      return sendSuccess({ res, data: tasks, message: 'Event tasks retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async updateTaskStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await service.updateTaskStatus(req.params.taskId as string, req.body.status);
      return sendSuccess({ res, data: task, message: 'Task status updated' });
    } catch (err) {
      return next(err);
    }
  }

  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await service.updateTask(req.params.taskId as string, req.body);
      return sendSuccess({ res, data: task, message: 'Task updated successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.deleteTask(req.params.taskId as string);
      return sendSuccess({ res, data: result, message: 'Task deleted successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async getParticipants(req: Request, res: Response, next: NextFunction) {
    try {
      const participants = await service.getEventParticipants(req.params.id as string);
      return sendSuccess({ res, data: participants, message: 'Participants roster retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async cancelEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.cancelEvent(req.params.id as string, req.user!.id, req.body.reason);
      return sendSuccess({ res, data: result.event, message: result.message });
    } catch (err) {
      return next(err);
    }
  }

  async deleteEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.deleteEvent(req.params.id as string, req.user!.id);
      return sendSuccess({ res, data: result.event, message: result.message });
    } catch (err) {
      return next(err);
    }
  }

  async assignVolunteer(req: Request, res: Response, next: NextFunction) {
    try {
      const { targetUserId, roleTitle } = req.body;
      const result = await service.assignVolunteer(req.params.id as string, targetUserId, roleTitle, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Volunteer assigned successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async removeVolunteer(req: Request, res: Response, next: NextFunction) {
    try {
      const targetUserId = req.params.userId || req.body.targetUserId;
      const result = await service.removeVolunteer(req.params.id as string, targetUserId, req.user!.id);
      return sendSuccess({ res, data: null, message: result.message });
    } catch (err) {
      return next(err);
    }
  }

  async getEligibleHeads(req: Request, res: Response, next: NextFunction) {
    try {
      const heads = await service.getEligibleHeads();
      return sendSuccess({ res, data: heads, message: 'Eligible heads retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getEligibleVolunteers(req: Request, res: Response, next: NextFunction) {
    try {
      const eventId = (req.query.eventId || req.params.id || req.params.eventId) as string | undefined;
      const volunteers = await service.getEligibleVolunteers(eventId);
      return sendSuccess({ res, data: volunteers, message: 'Eligible volunteers retrieved' });
    } catch (err) {
      return next(err);
    }
  }
}

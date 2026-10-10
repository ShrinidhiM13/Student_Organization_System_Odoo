import { Request, Response, NextFunction } from 'express';
import { HandoverService } from './handover.service';
import { sendSuccess } from '../../shared/utils/response';
import { Role } from '@prisma/client';

const service = new HandoverService();

export class HandoverController {
  async listHandovers(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await service.listHandovers();
      return sendSuccess({ res, data: list, message: 'Handovers retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getHandover(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await service.getHandoverById(req.params.id as string);
      return sendSuccess({ res, data: item, message: 'Handover retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createHandover(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await service.createHandover(req.body);
      return sendSuccess({ res, statusCode: 201, data: item, message: 'Handover created' });
    } catch (err) {
      return next(err);
    }
  }

  async toggleChecklist(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await service.toggleChecklistItem(req.params.itemId as string, req.body.isCompleted);
      return sendSuccess({ res, data: item, message: 'Checklist item updated' });
    } catch (err) {
      return next(err);
    }
  }

  async acknowledge(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await service.acknowledgeHandover(req.params.id as string, req.user!.id);
      return sendSuccess({ res, data: item, message: 'Handover acknowledged successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async searchMemory(req: Request, res: Response, next: NextFunction) {
    try {
      const query = req.query.query as string | undefined;
      const academicYear = req.query.academicYear as string | undefined;
      const role = req.query.role as Role | undefined;
      const results = await service.searchClubMemory({ query, academicYear, role });
      return sendSuccess({ res, data: results, message: 'Club Memory search completed' });
    } catch (err) {
      return next(err);
    }
  }
}

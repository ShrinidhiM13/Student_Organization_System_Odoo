import { Request, Response, NextFunction } from 'express';
import { FundraisingService } from './fundraising.service';
import { sendSuccess } from '../../shared/utils/response';
import { FundraisingStatus } from '@prisma/client';

const service = new FundraisingService();

export class FundraisingController {
  async listCampaigns(req: Request, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as FundraisingStatus | undefined;
      const campaigns = await service.listCampaigns(status);
      return sendSuccess({ res, data: campaigns, message: 'Campaigns retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      const campaign = await service.getCampaignById(req.params.id as string);
      return sendSuccess({ res, data: campaign, message: 'Campaign details retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      const campaign = await service.createCampaign(req.body, req.user!.id);
      return sendSuccess({ res, statusCode: 201, data: campaign, message: 'Campaign created' });
    } catch (err) {
      return next(err);
    }
  }

  async recordCollection(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.recordCashCollection({
        campaignId: req.params.id as string,
        collectorId: req.user!.id,
        donorName: req.body.donorName,
        donorContact: req.body.donorContact,
        amount: Number(req.body.amount),
        notes: req.body.notes,
      });
      return sendSuccess({ res, statusCode: 201, data: result, message: 'Cash collection recorded' });
    } catch (err) {
      return next(err);
    }
  }
}

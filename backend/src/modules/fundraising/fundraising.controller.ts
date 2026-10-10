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

  async listInvoices(req: Request, res: Response, next: NextFunction) {
    try {
      const invoices = await service.listInvoices(req.params.id as string);
      return sendSuccess({ res, data: invoices, message: 'Invoices retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async recordCollection(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.recordCashCollection({
        campaignId: req.params.id as string,
        collectorId: req.user!.id,
        customerName: req.body.customerName || req.body.donorName,
        customerContact: req.body.customerContact || req.body.donorContact,
        amount: Number(req.body.amount),
        paymentMode: req.body.paymentMode || req.body.paymentMethod,
        itemsPurchased: req.body.itemsPurchased || req.body.notes,
      });
      return sendSuccess({ res, statusCode: 201, data: result, message: 'Customer invoice generated and revenue booked' });
    } catch (err) {
      return next(err);
    }
  }

  async updateCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      const campaign = await service.updateCampaign(req.params.id as string, req.body, req.user!.id);
      return sendSuccess({ res, data: campaign, message: 'Fundraising campaign updated successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async cancelCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.cancelCampaign(req.params.id as string, req.user!.id, req.body.reason);
      return sendSuccess({ res, data: result, message: 'Fundraising campaign cancelled successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async deleteCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.deleteCampaign(req.params.id as string, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Fundraising campaign archived successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async assignHead(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.assignHead(req.params.id as string, req.body.headUserId, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Fundraising event head assigned successfully' });
    } catch (err) {
      return next(err);
    }
  }
}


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
      const headId = req.body.headUserId || req.body.targetUserId || req.body.userId;
      const result = await service.assignHead(req.params.id as string, headId, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Fundraising event head assigned successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async assignVolunteer(req: Request, res: Response, next: NextFunction) {
    try {
      const targetUserId = req.body.userId || req.body.targetUserId;
      const roleTitle = req.body.roleTitle || req.body.role || 'Fundraising Crew';
      const result = await service.assignVolunteer(req.params.id as string, targetUserId, roleTitle, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Volunteer assigned to fundraising campaign successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async removeVolunteer(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.removeVolunteer(req.params.id as string, req.params.userId as string, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Volunteer removed from fundraising campaign' });
    } catch (err) {
      return next(err);
    }
  }

  async listVolunteers(req: Request, res: Response, next: NextFunction) {
    try {
      const volunteers = await service.listVolunteers(req.params.id as string);
      return sendSuccess({ res, data: volunteers, message: 'Fundraising campaign volunteers retrieved' });
    } catch (err) {
      return next(err);
    }
  }
}


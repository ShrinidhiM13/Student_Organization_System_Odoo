import { Request, Response, NextFunction } from 'express';
import { MembershipService } from './membership.service';
import { sendSuccess } from '../../shared/utils/response';

const service = new MembershipService();

export class MembershipController {
  async getPlans(req: Request, res: Response, next: NextFunction) {
    try {
      const plans = await service.getPlans();
      return sendSuccess({ res, data: plans, message: 'Membership plans retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createPlan(req: Request, res: Response, next: NextFunction) {
    try {
      const plan = await service.createPlan(req.body);
      return sendSuccess({ res, statusCode: 201, data: plan, message: 'Membership plan created' });
    } catch (err) {
      return next(err);
    }
  }

  async updatePlan(req: Request, res: Response, next: NextFunction) {
    try {
      const plan = await service.updatePlan(req.params.id as string, req.body);
      return sendSuccess({ res, data: plan, message: 'Membership plan updated' });
    } catch (err) {
      return next(err);
    }
  }

  async createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await service.createMembershipPaymentOrder(req.user!.id, req.body.planId);
      return sendSuccess({ res, data: order, message: 'Payment order created' });
    } catch (err) {
      return next(err);
    }
  }

  async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.verifyAndActivateMembership({
        userId: req.user!.id,
        planId: req.body.planId,
        razorpayOrderId: req.body.razorpayOrderId,
        razorpayPaymentId: req.body.razorpayPaymentId,
        razorpaySignature: req.body.razorpaySignature,
      });
      return sendSuccess({ res, data: result, message: result.message });
    } catch (err) {
      return next(err);
    }
  }

  async getMyMembership(req: Request, res: Response, next: NextFunction) {
    try {
      const sub = await service.getMyMembership(req.user!.id);
      return sendSuccess({ res, data: sub, message: 'Current membership retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getMyMembershipHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const history = await service.getMyMembershipHistory(req.user!.id);
      return sendSuccess({ res, data: history, message: 'Membership payment history retrieved' });
    } catch (err) {
      return next(err);
    }
  }
}

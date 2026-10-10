import { Request, Response, NextFunction } from 'express';
import { VerificationService } from './verification.service';
import { sendSuccess } from '../../shared/utils/response';
import { ApplicationStatus } from '@prisma/client';

const service = new VerificationService();

export class VerificationController {
  async submitStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const application = await service.submitStudentApplication(req.user!.id, req.body);
      return sendSuccess({
        res,
        statusCode: 201,
        message: 'Student verification application submitted for admin review.',
        data: application,
      });
    } catch (err) {
      return next(err);
    }
  }

  async submitVolunteer(req: Request, res: Response, next: NextFunction) {
    try {
      const application = await service.submitVolunteerApplication(req.user!.id, req.body);
      return sendSuccess({
        res,
        statusCode: 201,
        message: 'Volunteer application submitted for admin review.',
        data: application,
      });
    } catch (err) {
      return next(err);
    }
  }

  async listStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as ApplicationStatus | undefined;
      const list = await service.listStudentApplications(status);
      return sendSuccess({ res, data: list, message: 'Student applications retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async listVolunteer(req: Request, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as ApplicationStatus | undefined;
      const list = await service.listVolunteerApplications(status);
      return sendSuccess({ res, data: list, message: 'Volunteer applications retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async reviewStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const applicationId = (req.params.id || req.body.applicationId) as string;
      const decision = (req.body.decision === 'APPROVE' || req.body.status === 'APPROVED'
        ? 'APPROVED'
        : req.body.decision === 'REJECT' || req.body.status === 'REJECTED'
        ? 'REJECTED'
        : (req.body.decision || req.body.status)) as 'APPROVED' | 'REJECTED';
      const rejectionReason = req.body.rejectionReason || req.body.reason;
      const result = await service.reviewStudentApplication({
        applicationId,
        decision,
        rejectionReason,
        adminId: req.user!.id,
      });
      return sendSuccess({
        res,
        data: result,
        message: `Student application ${decision ? decision.toLowerCase() : 'reviewed'} successfully`,
      });
    } catch (err) {
      return next(err);
    }
  }

  async reviewVolunteer(req: Request, res: Response, next: NextFunction) {
    try {
      const applicationId = (req.params.id || req.body.applicationId) as string;
      const decision = (req.body.decision === 'APPROVE' || req.body.status === 'APPROVED'
        ? 'APPROVED'
        : req.body.decision === 'REJECT' || req.body.status === 'REJECTED'
        ? 'REJECTED'
        : (req.body.decision || req.body.status)) as 'APPROVED' | 'REJECTED';
      const rejectionReason = req.body.rejectionReason || req.body.reason;
      const result = await service.reviewVolunteerApplication({
        applicationId,
        decision,
        rejectionReason,
        adminId: req.user!.id,
      });
      return sendSuccess({
        res,
        data: result,
        message: `Volunteer application ${decision ? decision.toLowerCase() : 'reviewed'} successfully`,
      });
    } catch (err) {
      return next(err);
    }
  }

  async getMyStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const status = await service.getMyStatus(req.user!.id);
      return sendSuccess({
        res,
        data: status,
        message: 'Verification status retrieved',
      });
    } catch (err) {
      return next(err);
    }
  }
}


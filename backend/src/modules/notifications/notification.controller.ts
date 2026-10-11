import { Request, Response, NextFunction } from 'express';
import { notificationService } from '../../shared/services/notification.service';
import { sendSuccess } from '../../shared/utils/response';

export class NotificationController {
  async getMyNotifications(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const unreadOnly = req.query.unread === 'true';
      const result = await notificationService.getUserNotifications(userId, unreadOnly);

      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Notifications retrieved successfully.',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const id = req.params.id as string;
      await notificationService.markAsRead(id, userId);

      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Notification marked as read.',
      });
    } catch (err) {
      return next(err);
    }
  }

  async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      await notificationService.markAllAsRead(userId);

      return sendSuccess({
        res,
        statusCode: 200,
        message: 'All notifications marked as read.',
      });
    } catch (err) {
      return next(err);
    }
  }
}

export const notificationController = new NotificationController();

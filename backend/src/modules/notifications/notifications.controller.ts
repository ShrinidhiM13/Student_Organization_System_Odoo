import { Request, Response } from "express";
import {
  notificationsService,
  NotificationsService,
} from "./notifications.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class NotificationsController {
  private service: NotificationsService;

  constructor(service = notificationsService) {
    this.service = service;
  }

  public list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.getUserNotifications(req.user!.id);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public markAsRead = async (req: Request, res: Response): Promise<void> => {
    const updated = await this.service.markAsRead(
      req.params.id,
      req.user!.id
    );
    sendSuccess(res, updated, HttpStatus.OK);
  };

  public markAllAsRead = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.markAllAsRead(req.user!.id);
    sendSuccess(res, result, HttpStatus.OK);
  };
}

export const notificationsController = new NotificationsController();

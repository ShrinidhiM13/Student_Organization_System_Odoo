import { Request, Response } from "express";
import {
  announcementsService,
  AnnouncementsService,
} from "./announcements.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class AnnouncementsController {
  private service: AnnouncementsService;

  constructor(service = announcementsService) {
    this.service = service;
  }

  public create = async (req: Request, res: Response): Promise<void> => {
    const item = await this.service.createAnnouncement(
      req.user!.id,
      req.body
    );
    sendSuccess(res, item, HttpStatus.CREATED);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const primaryRole = req.user?.roles?.[0];
    const items = await this.service.getAnnouncements(primaryRole);
    sendSuccess(res, items, HttpStatus.OK);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const item = await this.service.getAnnouncementById(req.params.id);
    sendSuccess(res, item, HttpStatus.OK);
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const item = await this.service.updateAnnouncement(
      req.params.id,
      req.body
    );
    sendSuccess(res, item, HttpStatus.OK);
  };

  public delete = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.deleteAnnouncement(req.params.id);
    sendSuccess(res, result, HttpStatus.OK);
  };
}

export const announcementsController = new AnnouncementsController();

import { Request, Response } from "express";
import { eventsService, EventsService } from "./events.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class EventsController {
  private service: EventsService;

  constructor(service = eventsService) {
    this.service = service;
  }

  public create = async (req: Request, res: Response): Promise<void> => {
    const event = await this.service.createEvent(req.body);
    sendSuccess(res, event, HttpStatus.CREATED);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const userRoles = req.user?.roles || [];
    const canSeeDrafts =
      userRoles.includes("ADMIN") ||
      userRoles.includes("PRESIDENT") ||
      userRoles.includes("EVENT_MANAGER");

    const result = await this.service.getEvents(req.query as any, canSeeDrafts);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const event = await this.service.getEventById(req.params.id);
    sendSuccess(res, event, HttpStatus.OK);
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const event = await this.service.updateEvent(req.params.id, req.body);
    sendSuccess(res, event, HttpStatus.OK);
  };

  public delete = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.deleteEvent(req.params.id);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public addTier = async (req: Request, res: Response): Promise<void> => {
    const tier = await this.service.addTicketTier(req.params.id, req.body);
    sendSuccess(res, tier, HttpStatus.CREATED);
  };

  public updateTier = async (req: Request, res: Response): Promise<void> => {
    const tier = await this.service.updateTicketTier(
      req.params.id,
      req.params.tierId,
      req.body
    );
    sendSuccess(res, tier, HttpStatus.OK);
  };

  public deleteTier = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.deleteTicketTier(
      req.params.id,
      req.params.tierId
    );
    sendSuccess(res, result, HttpStatus.OK);
  };
}

export const eventsController = new EventsController();

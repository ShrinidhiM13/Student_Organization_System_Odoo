import { Request, Response } from "express";
import { ticketingService, TicketingService } from "./ticketing.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class TicketingController {
  private service: TicketingService;

  constructor(service = ticketingService) {
    this.service = service;
  }

  public order = async (req: Request, res: Response): Promise<void> => {
    const order = await this.service.orderTickets(req.user!.id, req.body);
    sendSuccess(res, order, HttpStatus.CREATED);
  };

  public getMyTickets = async (req: Request, res: Response): Promise<void> => {
    const tickets = await this.service.getUserTickets(req.user!.id);
    sendSuccess(res, tickets, HttpStatus.OK);
  };

  public getOrderById = async (req: Request, res: Response): Promise<void> => {
    const userRoles = req.user?.roles || [];
    const isElevated =
      userRoles.includes("ADMIN") ||
      userRoles.includes("PRESIDENT") ||
      userRoles.includes("EVENT_MANAGER");

    const order = await this.service.getOrderById(
      req.params.id,
      req.user?.id,
      isElevated
    );
    sendSuccess(res, order, HttpStatus.OK);
  };

  public checkIn = async (req: Request, res: Response): Promise<void> => {
    const ticket = await this.service.checkInTicket(
      req.body.ticketCode,
      req.user!.id
    );
    sendSuccess(res, ticket, HttpStatus.OK);
  };
}

export const ticketingController = new TicketingController();

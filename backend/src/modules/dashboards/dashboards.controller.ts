import { Request, Response } from "express";
import { dashboardsService, DashboardsService } from "./dashboards.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class DashboardsController {
  private service: DashboardsService;

  constructor(service = dashboardsService) {
    this.service = service;
  }

  public getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.service.getLeadershipStats();
    sendSuccess(res, stats, HttpStatus.OK);
  };
}

export const dashboardsController = new DashboardsController();

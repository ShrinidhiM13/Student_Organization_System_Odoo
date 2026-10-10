import { Request, Response } from "express";
import { fundraisingService, FundraisingService } from "./fundraising.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class FundraisingController {
  private service: FundraisingService;

  constructor(service = fundraisingService) {
    this.service = service;
  }

  public create = async (req: Request, res: Response): Promise<void> => {
    const campaign = await this.service.createCampaign(req.body);
    sendSuccess(res, campaign, HttpStatus.CREATED);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const includeAll = req.query.includeAll === "true";
    const campaigns = await this.service.getCampaigns(includeAll);
    sendSuccess(res, campaigns, HttpStatus.OK);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const campaign = await this.service.getCampaignById(req.params.id);
    sendSuccess(res, campaign, HttpStatus.OK);
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const campaign = await this.service.updateCampaign(req.params.id, req.body);
    sendSuccess(res, campaign, HttpStatus.OK);
  };

  public donate = async (req: Request, res: Response): Promise<void> => {
    const donation = await this.service.recordDonation(
      req.params.id,
      req.body,
      req.user?.id
    );
    sendSuccess(res, donation, HttpStatus.CREATED);
  };
}

export const fundraisingController = new FundraisingController();

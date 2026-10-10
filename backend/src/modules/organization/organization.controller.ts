import { Request, Response } from "express";
import {
  organizationService,
  OrganizationService,
} from "./organization.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class OrganizationController {
  private service: OrganizationService;

  constructor(service = organizationService) {
    this.service = service;
  }

  public getProfile = async (
    _req: Request,
    res: Response
  ): Promise<void> => {
    const profile = await this.service.getProfile();
    sendSuccess(res, profile, HttpStatus.OK);
  };

  public updateProfile = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const updated = await this.service.updateProfile(
      req.body,
      req.user?.id
    );
    sendSuccess(res, updated, HttpStatus.OK);
  };
}

export const organizationController = new OrganizationController();

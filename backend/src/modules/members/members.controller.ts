import { Request, Response } from "express";
import { membersService, MembersService } from "./members.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class MembersController {
  private service: MembersService;

  constructor(service = membersService) {
    this.service = service;
  }

  public create = async (req: Request, res: Response): Promise<void> => {
    const member = await this.service.createMember(req.body);
    sendSuccess(res, member, HttpStatus.CREATED);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.getMembers(req.query as any);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const member = await this.service.getMemberById(req.params.id);
    sendSuccess(res, member, HttpStatus.OK);
  };

  public getMe = async (req: Request, res: Response): Promise<void> => {
    const member = await this.service.getMemberByUserId(req.user!.id);
    sendSuccess(res, member, HttpStatus.OK);
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const member = await this.service.updateMember(req.params.id, req.body);
    sendSuccess(res, member, HttpStatus.OK);
  };

  public delete = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.deleteMember(req.params.id);
    sendSuccess(res, result, HttpStatus.OK);
  };
}

export const membersController = new MembersController();

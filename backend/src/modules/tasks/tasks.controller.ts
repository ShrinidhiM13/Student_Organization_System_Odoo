import { Request, Response } from "express";
import { tasksService, TasksService } from "./tasks.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class TasksController {
  private service: TasksService;

  constructor(service = tasksService) {
    this.service = service;
  }

  public create = async (req: Request, res: Response): Promise<void> => {
    const task = await this.service.createTask(req.body);
    sendSuccess(res, task, HttpStatus.CREATED);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.getTasks(req.query as any);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const task = await this.service.getTaskById(req.params.id);
    sendSuccess(res, task, HttpStatus.OK);
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const task = await this.service.updateTask(req.params.id, req.body);
    sendSuccess(res, task, HttpStatus.OK);
  };

  public delete = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.deleteTask(req.params.id);
    sendSuccess(res, result, HttpStatus.OK);
  };
}

export const tasksController = new TasksController();

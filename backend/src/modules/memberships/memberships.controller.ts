import { Request, Response } from "express";
import { membershipsService, MembershipsService } from "./memberships.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";
import { razorpayGateway } from "../../infrastructure/payments";
import { logger } from "../../config/logger";

export class MembershipsController {
  private service: MembershipsService;

  constructor(service = membershipsService) {
    this.service = service;
  }

  // --- Plans ---
  public createPlan = async (req: Request, res: Response): Promise<void> => {
    const plan = await this.service.createPlan(req.body);
    sendSuccess(res, plan, HttpStatus.CREATED);
  };

  public listPlans = async (req: Request, res: Response): Promise<void> => {
    const includeInactive = req.query.includeInactive === "true";
    const plans = await this.service.getPlans(includeInactive);
    sendSuccess(res, plans, HttpStatus.OK);
  };

  public getPlanById = async (req: Request, res: Response): Promise<void> => {
    const plan = await this.service.getPlanById(req.params.id);
    sendSuccess(res, plan, HttpStatus.OK);
  };

  public updatePlan = async (req: Request, res: Response): Promise<void> => {
    const plan = await this.service.updatePlan(req.params.id, req.body);
    sendSuccess(res, plan, HttpStatus.OK);
  };

  public deletePlan = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.deletePlan(req.params.id);
    sendSuccess(res, result, HttpStatus.OK);
  };

  // --- Subscriptions ---
  public subscribe = async (req: Request, res: Response): Promise<void> => {
    const membership = await this.service.subscribe(req.body, req.user?.id);
    sendSuccess(res, membership, HttpStatus.CREATED);
  };

  public listMemberships = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.getMemberships(req.query as any);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public getMembershipById = async (req: Request, res: Response): Promise<void> => {
    const membership = await this.service.getMembershipById(req.params.id);
    sendSuccess(res, membership, HttpStatus.OK);
  };

  public renew = async (req: Request, res: Response): Promise<void> => {
    const updated = await this.service.renewMembership(req.params.id);
    sendSuccess(res, updated, HttpStatus.OK);
  };

  public cancel = async (req: Request, res: Response): Promise<void> => {
    const updated = await this.service.cancelMembership(req.params.id);
    sendSuccess(res, updated, HttpStatus.OK);
  };

  // --- Razorpay Payment Actions ---
  public createPaymentOrder = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.id) {
      res.status(HttpStatus.UNAUTHORIZED).json({ success: false, message: "Authentication required" });
      return;
    }
    const orderData = await this.service.createPaymentOrder(req.user.id, req.body);
    sendSuccess(res, orderData, HttpStatus.CREATED);
  };

  public verifyPayment = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.id) {
      res.status(HttpStatus.UNAUTHORIZED).json({ success: false, message: "Authentication required" });
      return;
    }
    const membership = await this.service.verifyPayment(req.user.id, req.body);
    sendSuccess(res, membership, HttpStatus.OK);
  };

  public getMyMembership = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.id) {
      res.status(HttpStatus.UNAUTHORIZED).json({ success: false, message: "Authentication required" });
      return;
    }
    const result = await this.service.getMyMembership(req.user.id);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public handleWebhook = async (req: Request, res: Response): Promise<void> => {
    const signature = req.headers["x-razorpay-signature"] as string;
    if (!signature) {
      res.status(HttpStatus.BAD_REQUEST).json({ success: false, message: "Missing Razorpay webhook signature" });
      return;
    }

    const rawBody = (req as any).rawBody || JSON.stringify(req.body);
    const isValid = razorpayGateway.verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      logger.warn("Razorpay webhook signature verification failed");
      res.status(HttpStatus.BAD_REQUEST).json({ success: false, message: "Invalid webhook signature" });
      return;
    }

    const event = req.body?.event;
    logger.info("Razorpay webhook received and verified", { event });
    sendSuccess(res, { received: true, event }, HttpStatus.OK);
  };
}

export const membershipsController = new MembershipsController();

import { Request, Response } from "express";
import { merchandiseService, MerchandiseService } from "./merchandise.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class MerchandiseController {
  private service: MerchandiseService;

  constructor(service = merchandiseService) {
    this.service = service;
  }

  // --- Products ---
  public createProduct = async (req: Request, res: Response): Promise<void> => {
    const product = await this.service.createProduct(req.body);
    sendSuccess(res, product, HttpStatus.CREATED);
  };

  public listProducts = async (req: Request, res: Response): Promise<void> => {
    const includeInactive = req.query.includeInactive === "true";
    const category = req.query.category as string | undefined;
    const products = await this.service.getProducts(includeInactive, category);
    sendSuccess(res, products, HttpStatus.OK);
  };

  public getProductById = async (req: Request, res: Response): Promise<void> => {
    const product = await this.service.getProductById(req.params.id);
    sendSuccess(res, product, HttpStatus.OK);
  };

  public updateProduct = async (req: Request, res: Response): Promise<void> => {
    const product = await this.service.updateProduct(req.params.id, req.body);
    sendSuccess(res, product, HttpStatus.OK);
  };

  public deleteProduct = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.deleteProduct(req.params.id);
    sendSuccess(res, result, HttpStatus.OK);
  };

  // --- Variants & Inventory ---
  public addVariant = async (req: Request, res: Response): Promise<void> => {
    const variant = await this.service.addVariant(req.params.id, req.body);
    sendSuccess(res, variant, HttpStatus.CREATED);
  };

  public adjustStock = async (req: Request, res: Response): Promise<void> => {
    const variant = await this.service.adjustStock(
      req.params.variantId,
      req.body
    );
    sendSuccess(res, variant, HttpStatus.OK);
  };

  // --- Orders ---
  public placeOrder = async (req: Request, res: Response): Promise<void> => {
    const order = await this.service.placeOrder(req.user!.id, req.body);
    sendSuccess(res, order, HttpStatus.CREATED);
  };

  public listOrders = async (req: Request, res: Response): Promise<void> => {
    const userRoles = req.user?.roles || [];
    const isStaff =
      userRoles.includes("ADMIN") ||
      userRoles.includes("PRESIDENT") ||
      userRoles.includes("INVENTORY_MANAGER");

    const orders = await this.service.getOrders(req.user!.id, isStaff);
    sendSuccess(res, orders, HttpStatus.OK);
  };

  public getOrderById = async (req: Request, res: Response): Promise<void> => {
    const userRoles = req.user?.roles || [];
    const isStaff =
      userRoles.includes("ADMIN") ||
      userRoles.includes("PRESIDENT") ||
      userRoles.includes("INVENTORY_MANAGER");

    const order = await this.service.getOrderById(
      req.params.id,
      req.user!.id,
      isStaff
    );
    sendSuccess(res, order, HttpStatus.OK);
  };

  public updateOrderStatus = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const order = await this.service.updateOrderStatus(
      req.params.id,
      req.body
    );
    sendSuccess(res, order, HttpStatus.OK);
  };
}

export const merchandiseController = new MerchandiseController();

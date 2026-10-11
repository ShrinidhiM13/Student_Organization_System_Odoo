import { Request, Response, NextFunction } from 'express';
import { MerchandiseService } from './merchandise.service';
import { sendSuccess } from '../../shared/utils/response';

const service = new MerchandiseService();

export class MerchandiseController {
  async listProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const isMember = req.user?.hasActiveMembership || false;
      const products = await service.listProducts(false, isMember);
      return sendSuccess({ res, data: products, message: 'Products retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await service.getProductById(req.params.id as string);
      return sendSuccess({ res, data: product, message: 'Product retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await service.createProduct(req.body);
      return sendSuccess({ res, statusCode: 201, data: product, message: 'Product created' });
    } catch (err) {
      return next(err);
    }
  }

  async updateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await service.updateProduct(req.params.id as string, req.body);
      return sendSuccess({ res, data: product, message: 'Product updated' });
    } catch (err) {
      return next(err);
    }
  }

  async deleteProduct(req: Request, res: Response, next: NextFunction) {
    try {
      await service.deleteProduct(req.params.id as string);
      return sendSuccess({ res, data: null, message: 'Product deleted from catalog' });
    } catch (err) {
      return next(err);
    }
  }

  async createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.createOrder({
        userId: req.user!.id,
        items: req.body.items,
        deliveryType: req.body.deliveryType,
        deliveryAddress: req.body.deliveryAddress,
      });
      return sendSuccess({ res, data: result, message: 'Order created' });
    } catch (err) {
      return next(err);
    }
  }

  async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.verifyOrderPayment(req.body);
      return sendSuccess({ res, data: result, message: 'Payment confirmed & order ready' });
    } catch (err) {
      return next(err);
    }
  }

  async verifyPickup(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.verifyCampusPickup(
        req.params.orderNumber as string,
        req.user!.id
      );
      return sendSuccess({ res, data: result, message: 'Campus pickup verified' });
    } catch (err) {
      return next(err);
    }
  }

  async getMyOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const orders = await service.getUserOrders(req.user!.id);
      return sendSuccess({ res, data: orders, message: 'Orders retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async listAllOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as any;
      const orders = await service.listAllOrders(status);
      return sendSuccess({ res, data: orders, message: 'All merchandise orders retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async updateOrderStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await service.updateOrderStatus(
        req.params.id as string,
        req.body.status as any,
        req.user!.id
      );
      return sendSuccess({ res, data: order, message: 'Order status updated successfully' });
    } catch (err) {
      return next(err);
    }
  }
}


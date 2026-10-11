import { Router } from 'express';
import { MerchandiseController } from './merchandise.controller';
import { requireAuth, optionalAuth } from '../../shared/middlewares/auth';
import { requirePresident, requireRole } from '../../shared/middlewares/rbac';
import { Role } from '@prisma/client';

const router = Router();
const controller = new MerchandiseController();

// Public catalog
router.get('/products', optionalAuth, controller.listProducts);
router.get('/products/:id', optionalAuth, controller.getProduct);
router.get('/items', optionalAuth, controller.listProducts);
router.get('/items/:id', optionalAuth, controller.getProduct);

router.use(requireAuth);

router.post('/products', requirePresident, controller.createProduct);
router.put('/products/:id', requirePresident, controller.updateProduct);
router.delete('/products/:id', requirePresident, controller.deleteProduct);
router.get(
  '/admin/orders',
  requireRole(Role.PRESIDENT, Role.TREASURER),
  controller.listAllOrders
);
router.patch(
  '/admin/orders/:id/status',
  requireRole(Role.PRESIDENT, Role.TREASURER),
  controller.updateOrderStatus
);
router.get(
  '/orders',
  requireRole(Role.PRESIDENT, Role.TREASURER),
  controller.listAllOrders
);
router.patch(
  '/orders/:id/status',
  requireRole(Role.PRESIDENT, Role.TREASURER),
  controller.updateOrderStatus
);
router.post('/orders', controller.createOrder);
router.post('/orders/verify-payment', controller.verifyPayment);
router.get('/my-orders', controller.getMyOrders);
router.get('/orders/my-orders', controller.getMyOrders);

// Campus pickup verification by Volunteer, Event Head, President
router.post(
  '/orders/:orderNumber/pickup',
  requireRole(Role.PRESIDENT, Role.VOLUNTEER, Role.EVENT_HEAD),
  controller.verifyPickup
);

export default router;



import { Router } from "express";
import { merchandiseController } from "./merchandise.controller";
import {
  createProductSchema,
  updateProductSchema,
  createVariantSchema,
  adjustStockSchema,
  createMerchandiseOrderSchema,
  updateOrderStatusSchema,
  productIdParamSchema,
  singleVariantParamSchema,
  merchandiseOrderIdParamSchema,
} from "./merchandise.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// --- Products Routes (Public / Staff) ---
router.get("/products", asyncHandler(merchandiseController.listProducts));

router.get(
  "/products/:id",
  validateRequest({ params: productIdParamSchema }),
  asyncHandler(merchandiseController.getProductById)
);

router.post(
  "/products",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "INVENTORY_MANAGER"),
  validateRequest({ body: createProductSchema }),
  asyncHandler(merchandiseController.createProduct)
);

router.patch(
  "/products/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "INVENTORY_MANAGER"),
  validateRequest({
    params: productIdParamSchema,
    body: updateProductSchema,
  }),
  asyncHandler(merchandiseController.updateProduct)
);

router.delete(
  "/products/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "INVENTORY_MANAGER"),
  validateRequest({ params: productIdParamSchema }),
  asyncHandler(merchandiseController.deleteProduct)
);

// --- Variants & Inventory Stock ---
router.post(
  "/products/:id/variants",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "INVENTORY_MANAGER"),
  validateRequest({
    params: productIdParamSchema,
    body: createVariantSchema,
  }),
  asyncHandler(merchandiseController.addVariant)
);

router.patch(
  "/variants/:variantId/stock",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "INVENTORY_MANAGER"),
  validateRequest({
    params: singleVariantParamSchema,
    body: adjustStockSchema,
  }),
  asyncHandler(merchandiseController.adjustStock)
);

// --- Orders ---
router.post(
  "/orders",
  authenticate,
  validateRequest({ body: createMerchandiseOrderSchema }),
  asyncHandler(merchandiseController.placeOrder)
);

router.get("/orders", authenticate, asyncHandler(merchandiseController.listOrders));

router.get(
  "/orders/:id",
  authenticate,
  validateRequest({ params: merchandiseOrderIdParamSchema }),
  asyncHandler(merchandiseController.getOrderById)
);

router.patch(
  "/orders/:id/status",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "INVENTORY_MANAGER"),
  validateRequest({
    params: merchandiseOrderIdParamSchema,
    body: updateOrderStatusSchema,
  }),
  asyncHandler(merchandiseController.updateOrderStatus)
);

export default router;

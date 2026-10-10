import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(150),
  description: z.string().trim().max(2000).optional(),
  category: z
    .enum(["APPAREL", "ACCESSORIES", "STATIONERY", "MEMORABILIA"])
    .default("APPAREL"),
  basePrice: z.number().min(0).default(0),
  imageUrl: z.string().trim().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

export const updateProductSchema = createProductSchema.partial();

export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const createVariantSchema = z.object({
  name: z.string().trim().min(1, "Variant name is required").max(100),
  sku: z.string().trim().min(2, "SKU is required").max(50),
  price: z.number().min(0, "Price must be non-negative"),
  stockQuantity: z.number().int().min(0).default(0),
});

export type CreateVariantInput = z.infer<typeof createVariantSchema>;

export const adjustStockSchema = z.object({
  adjustment: z.number().int("Adjustment must be an integer"),
});

export type AdjustStockInput = z.infer<typeof adjustStockSchema>;

export const merchandiseOrderItemSchema = z.object({
  variantId: z.string().uuid("Invalid variant ID"),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const createMerchandiseOrderSchema = z.object({
  items: z.array(merchandiseOrderItemSchema).min(1, "At least one item is required"),
  shippingAddress: z.string().trim().max(500).optional(),
  paymentProvider: z
    .enum(["RAZORPAY", "CASH", "BANK_TRANSFER", "MANUAL"])
    .default("MANUAL"),
  transactionRef: z.string().trim().max(100).optional(),
});

export type CreateMerchandiseOrderInput = z.infer<typeof createMerchandiseOrderSchema>;

export const updateOrderStatusSchema = z.object({
  status: z.enum(["PAID", "FULFILLED", "CANCELLED"]),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const productIdParamSchema = z.object({
  id: z.string().uuid("Invalid product ID"),
});

export const variantParamSchema = z.object({
  id: z.string().uuid("Invalid product ID"),
  variantId: z.string().uuid("Invalid variant ID"),
});

export const singleVariantParamSchema = z.object({
  variantId: z.string().uuid("Invalid variant ID"),
});

export const merchandiseOrderIdParamSchema = z.object({
  id: z.string().uuid("Invalid order ID"),
});

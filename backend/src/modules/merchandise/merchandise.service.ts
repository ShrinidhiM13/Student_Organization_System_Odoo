import { prisma } from "../../infrastructure/database/prisma.client";
import {
  CreateProductInput,
  UpdateProductInput,
  CreateVariantInput,
  AdjustStockInput,
  CreateMerchandiseOrderInput,
  UpdateOrderStatusInput,
} from "./merchandise.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { ConflictError } from "../../shared/errors/conflict-error";
import { BadRequestError } from "../../shared/errors/bad-request-error";
import { ForbiddenError } from "../../shared/errors/forbidden-error";
import { Prisma } from "@prisma/client";

export class MerchandiseService {
  // --- Product Management ---

  public async createProduct(data: CreateProductInput) {
    return prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        category: data.category,
        basePrice: new Prisma.Decimal(data.basePrice),
        imageUrl: data.imageUrl,
        isActive: data.isActive,
      },
    });
  }

  public async getProducts(includeInactive = false, category?: string) {
    const where: Prisma.ProductWhereInput = {};
    if (!includeInactive) {
      where.isActive = true;
    }
    if (category) {
      where.category = category;
    }

    return prisma.product.findMany({
      where,
      include: {
        variants: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  public async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: { variants: true },
    });

    if (!product) {
      throw new NotFoundError("Product not found");
    }

    return product;
  }

  public async updateProduct(id: string, data: UpdateProductInput) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Product not found");
    }

    return prisma.product.update({
      where: { id },
      data: {
        ...data,
        basePrice:
          data.basePrice !== undefined ? new Prisma.Decimal(data.basePrice) : undefined,
      },
      include: { variants: true },
    });
  }

  public async deleteProduct(id: string) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Product not found");
    }

    // Soft delete product
    return prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // --- Variants & Inventory ---

  public async addVariant(productId: string, data: CreateVariantInput) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new NotFoundError("Product not found");
    }

    const existingSku = await prisma.productVariant.findUnique({
      where: { sku: data.sku },
    });
    if (existingSku) {
      throw new ConflictError(`Variant SKU '${data.sku}' already exists`);
    }

    return prisma.productVariant.create({
      data: {
        productId,
        name: data.name,
        sku: data.sku,
        price: new Prisma.Decimal(data.price),
        stockQuantity: data.stockQuantity,
      },
    });
  }

  public async adjustStock(variantId: string, data: AdjustStockInput) {
    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) {
      throw new NotFoundError("Product variant not found");
    }

    const newStock = variant.stockQuantity + data.adjustment;
    if (newStock < 0) {
      throw new BadRequestError(
        `Cannot reduce stock below 0. Current stock: ${variant.stockQuantity}, adjustment: ${data.adjustment}`
      );
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.productVariant.update({
        where: { id: variantId },
        data: { stockQuantity: newStock },
      });

      await tx.stockMovement.create({
        data: {
          variantId,
          quantityChange: data.adjustment,
          type: data.adjustment > 0 ? "RESTOCK" : "INVENTORY_AUDIT",
          previousStock: variant.stockQuantity,
          newStock,
          reason: "Manual stock adjustment",
        },
      });

      return updated;
    });
  }

  // --- Orders ---

  public async placeOrder(userId: string, data: CreateMerchandiseOrderInput) {
    return prisma.$transaction(async (tx) => {
      let totalAmount = new Prisma.Decimal(0);
      const orderItemsData: Array<{
        variantId: string;
        quantity: number;
        unitPrice: Prisma.Decimal;
      }> = [];

      const member = await tx.member.findUnique({ where: { userId } });
      const isMemberActive = member && member.status === "ACTIVE";

      for (const item of data.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: { product: true },
        });

        if (!variant) {
          throw new NotFoundError(`Variant ${item.variantId} not found`);
        }

        if (!variant.product.isActive) {
          throw new BadRequestError(`Product '${variant.product.name}' is inactive`);
        }

        if (variant.stockQuantity < item.quantity) {
          throw new BadRequestError(
            `Insufficient stock for '${variant.product.name} - ${variant.name}'. Available: ${variant.stockQuantity}, requested: ${item.quantity}`
          );
        }

        const newStock = variant.stockQuantity - item.quantity;

        // Decrement stock atomically
        await tx.productVariant.update({
          where: { id: variant.id },
          data: {
            stockQuantity: { decrement: item.quantity },
          },
        });

        await tx.stockMovement.create({
          data: {
            variantId: variant.id,
            quantityChange: -item.quantity,
            type: "ORDER_DEDUCTION",
            previousStock: variant.stockQuantity,
            newStock,
            reason: "Merchandise order purchase",
            referenceType: "MERCHANDISE_ORDER",
            createdByUserId: userId,
          },
        });

        const applicablePrice =
          isMemberActive && variant.memberPrice !== null
            ? variant.memberPrice
            : variant.price;

        const itemTotal = applicablePrice.mul(item.quantity);
        totalAmount = totalAmount.add(itemTotal);

        orderItemsData.push({
          variantId: variant.id,
          quantity: item.quantity,
          unitPrice: applicablePrice,
        });
      }

      const orderNumber = `MER-${Date.now().toString().slice(-6)}${Math.floor(
        100 + Math.random() * 900
      )}`;

      let paymentId: string | undefined;

      if (totalAmount.greaterThan(0)) {
        const paymentNumber = `PAY-${Date.now().toString().slice(-6)}${Math.floor(
          100 + Math.random() * 900
        )}`;
        const payment = await tx.payment.create({
          data: {
            paymentNumber,
            amount: totalAmount,
            provider: data.paymentProvider || "MANUAL",
            status: "SUCCESS",
            referenceType: "MERCHANDISE_ORDER",
            referenceId: orderNumber,
            transactionRef: data.transactionRef,
          },
        });
        paymentId = payment.id;

        const txNumber = `TX-${Date.now().toString().slice(-6)}${Math.floor(
          100 + Math.random() * 900
        )}`;
        await tx.financialTransaction.create({
          data: {
            transactionNumber: txNumber,
            type: "INCOME",
            category: "MERCHANDISE",
            amount: totalAmount,
            description: `Merchandise order ${orderNumber}`,
            referenceType: "MERCHANDISE_ORDER",
            referenceId: orderNumber,
            recordedByUserId: userId,
          },
        });
      }

      const order = await tx.merchandiseOrder.create({
        data: {
          orderNumber,
          userId,
          totalAmount,
          status: "PAID",
          shippingAddress: data.shippingAddress,
          paymentId,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              variant: {
                include: { product: true },
              },
            },
          },
        },
      });

      return order;
    });
  }

  public async getOrders(userId: string, isStaff: boolean) {
    const where: Prisma.MerchandiseOrderWhereInput = {};
    if (!isStaff) {
      where.userId = userId;
    }

    return prisma.merchandiseOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            variant: {
              include: { product: true },
            },
          },
        },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  public async getOrderById(orderId: string, userId: string, isStaff: boolean) {
    const order = await prisma.merchandiseOrder.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            variant: {
              include: { product: true },
            },
          },
        },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!order) {
      throw new NotFoundError("Order not found");
    }

    if (!isStaff && order.userId !== userId) {
      throw new ForbiddenError("You do not have permission to view this order");
    }

    return order;
  }

  public async updateOrderStatus(orderId: string, data: UpdateOrderStatusInput) {
    const order = await prisma.merchandiseOrder.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundError("Order not found");
    }

    return prisma.merchandiseOrder.update({
      where: { id: orderId },
      data: { status: data.status },
    });
  }
}

export const merchandiseService = new MerchandiseService();

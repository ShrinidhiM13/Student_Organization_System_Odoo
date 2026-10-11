import { prisma } from '../../config/prisma';
import {
  BadRequestError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
} from '../../shared/errors/AppError';
import {
  DeliveryType,
  OrderStatus,
  PaymentType,
  PaymentStatus,
  Role,
} from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { razorpay } from '../../config/razorpay';
import { env } from '../../config/env';
import crypto from 'crypto';
import { cacheService } from '../../shared/services/cache.service';
import { queueService } from '../../shared/services/queue.service';

export class MerchandiseService {
  async listProducts(includeArchived = false, isMember = false) {
    const cacheKey = `cache:merchandise:list:${includeArchived ? '1' : '0'}:${isMember ? '1' : '0'}`;

    return cacheService.remember(cacheKey, 180, async () => {
      const where: any = {
        isArchived: includeArchived ? undefined : false,
      };
      if (!isMember) {
        // Non-members only see non-members-only products
        where.isMembersOnly = false;
      }

      return prisma.merchandiseProduct.findMany({
        where,
        include: {
          variants: {
            orderBy: { size: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    });
  }

  async getProductById(id: string) {
    const cacheKey = `cache:merchandise:item:${id}`;

    return cacheService.remember(cacheKey, 180, async () => {
      const product = await prisma.merchandiseProduct.findUnique({
        where: { id },
        include: { variants: true },
      });
      if (!product) throw new NotFoundError('Product not found');
      return product;
    });
  }

  async createProduct(data: {
    name: string;
    description: string;
    imageUrl?: string;
    basePrice: number;
    isMembersOnly?: boolean;
    variants: Array<{ size: string; color?: string; stockQuantity: number }>;
  }) {
    const product = await prisma.merchandiseProduct.create({
      data: {
        name: data.name,
        description: data.description,
        imageUrl: data.imageUrl,
        basePrice: data.basePrice,
        isMembersOnly: data.isMembersOnly || false,
        variants: {
          create: data.variants.map((v) => ({
            size: v.size,
            color: v.color || 'Default',
            stockQuantity: v.stockQuantity,
            sku: `SKU-${Date.now()}-${v.size}-${crypto.randomBytes(2).toString('hex')}`.toUpperCase(),
          })),
        },
      },
      include: { variants: true },
    });

    await cacheService.del('cache:merchandise:*');
    return product;
  }

  async updateProduct(id: string, data: {
    name?: string;
    description?: string;
    imageUrl?: string;
    basePrice?: number;
    isMembersOnly?: boolean;
    variants?: Array<{ size: string; color?: string; stockQuantity: number }>;
  }) {
    const exists = await prisma.merchandiseProduct.findUnique({
      where: { id },
      include: { variants: true },
    });
    if (!exists) throw new NotFoundError('Product not found');

    if (data.variants && data.variants.length > 0) {
      await prisma.merchandiseVariant.deleteMany({ where: { productId: id } });
      await prisma.merchandiseVariant.createMany({
        data: data.variants.map((v) => ({
          productId: id,
          size: v.size,
          color: v.color || 'Default',
          stockQuantity: v.stockQuantity,
          sku: `SKU-${Date.now()}-${v.size}-${crypto.randomBytes(2).toString('hex')}`.toUpperCase(),
        })),
      });
    }

    const updated = await prisma.merchandiseProduct.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
        ...(data.basePrice !== undefined && { basePrice: data.basePrice }),
        ...(data.isMembersOnly !== undefined && { isMembersOnly: data.isMembersOnly }),
      },
      include: { variants: true },
    });

    await cacheService.del('cache:merchandise:*');
    return updated;
  }

  async deleteProduct(id: string) {
    const exists = await prisma.merchandiseProduct.findUnique({ where: { id } });
    if (!exists) throw new NotFoundError('Product not found');
    await prisma.merchandiseProduct.update({ where: { id }, data: { isArchived: true } });
    await cacheService.del('cache:merchandise:*');
  }

  // Create Merchandise Order with Concurrency Protection

  async createOrder({
    userId,
    items,
    deliveryType,
    deliveryAddress,
  }: {
    userId: string;
    items: Array<{ variantId: string; quantity: number }>;
    deliveryType: DeliveryType;
    deliveryAddress?: string;
  }) {
    if (!items || items.length === 0) {
      throw new BadRequestError('Order must contain at least one item');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        subscriptions: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
          include: { plan: true },
        },
        studentApplication: true,
      },
    });
    if (!user) throw new NotFoundError('User not found');

    const hasActiveMembership = user.subscriptions.length > 0;
    let memberDiscountPercent = 0;
    if (hasActiveMembership && user.subscriptions[0]?.plan) {
      memberDiscountPercent = Number(user.subscriptions[0].plan.merchDiscountPercent || 0);
    }

    const orderNumber = `ORD-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    // Execute atomic inventory check and decrement inside a transaction
    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData = [];

      for (const item of items) {
        // Atomic stock decrement
        const updatedRows = await tx.$executeRawUnsafe(
          'UPDATE `MerchandiseVariant` SET `stockQuantity` = `stockQuantity` - ? WHERE `id` = ? AND `stockQuantity` >= ?',
          item.quantity,
          item.variantId,
          item.quantity
        );

        if (updatedRows === 0) {
          throw new ConflictError('One or more selected items are out of stock!');
        }

        const variant = await tx.merchandiseVariant.findUnique({
          where: { id: item.variantId },
          include: { product: true },
        });

        if (!variant) throw new NotFoundError('Variant not found');

        // Check if members only
        if (variant.product.isMembersOnly && !hasActiveMembership && user.primaryRole !== Role.PRESIDENT) {
          if (user.studentApplication?.status === 'PENDING') {
            throw new ForbiddenError(
              `"${variant.product.name}" is restricted to active members. Your membership application is currently Pending Approval.`
            );
          }
          throw new ForbiddenError(`"${variant.product.name}" is restricted to active Organization Members.`);
        }

        const unitPrice = Number(variant.product.basePrice);
        const totalPrice = unitPrice * item.quantity;
        subtotal += totalPrice;

        orderItemsData.push({
          variantId: variant.id,
          quantity: item.quantity,
          unitPrice,
          totalPrice,
        });
      }

      const discountAmount = (subtotal * memberDiscountPercent) / 100;
      const totalAmount = Math.max(0, subtotal - discountAmount);

      const newOrder = await tx.merchandiseOrder.create({
        data: {
          orderNumber,
          userId,
          subtotal,
          discountAmount,
          totalAmount,
          deliveryType: deliveryType || ('CAMPUS_COLLECTION' as any),
          deliveryAddress: deliveryAddress || null,
          status: OrderStatus.PENDING_PAYMENT,
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });

      return newOrder;
    });

    // Create Razorpay Order
    const amountInPaise = Math.round(Number(order.totalAmount) * 100);
    let rzpOrder: any;
    try {
      rzpOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: orderNumber,
        notes: { orderId: order.id, userId },
      });
    } catch (err) {
      rzpOrder = { id: `order_sim_${Date.now()}`, amount: amountInPaise, currency: 'INR' };
    }

    await prisma.paymentTransaction.create({
      data: {
        transactionReference: orderNumber,
        razorpayOrderId: rzpOrder.id,
        amount: order.totalAmount,
        currency: 'INR',
        type: PaymentType.MERCHANDISE,
        status: PaymentStatus.CREATED,
        userId,
        metadata: { orderId: order.id },
      },
    });

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      order,
      orderSummary: {
        subtotal: order.subtotal,
        discountAmount: order.discountAmount,
        totalAmount: order.totalAmount,
      },
      paymentDetails: {
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: env.RAZORPAY_KEY_ID,
      },
    };
  }

  // Verify Merchandise Payment
  async verifyOrderPayment({
    orderId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  }: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const isDev = process.env.NODE_ENV !== 'production' && razorpayOrderId.startsWith('order_sim_');
    if (!isDev) {
      const generatedSignature = crypto
        .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (generatedSignature !== razorpaySignature) {
        throw new BadRequestError('Payment signature verification failed.');
      }
    }

    const order = await prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.updateMany({
        where: { razorpayOrderId },
        data: {
          razorpayPaymentId,
          razorpaySignature,
          status: PaymentStatus.CAPTURED,
        },
      });

      return tx.merchandiseOrder.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.READY_FOR_PICKUP,
          paymentTransactionId: razorpayPaymentId,
        },
        include: { items: { include: { variant: { include: { product: true } } } } },
      });
    });

    return order;
  }

  // Campus Pickup Verification by Volunteer / Staff
  async verifyCampusPickup(orderNumber: string, verifiedById: string) {
    const order = await prisma.merchandiseOrder.findUnique({
      where: { orderNumber },
    });

    if (!order) throw new NotFoundError('Order not found');

    if (order.status === OrderStatus.COLLECTED) {
      throw new ConflictError(`Order was already collected on ${order.collectedAt?.toLocaleDateString()}`);
    }

    const updated = await prisma.merchandiseOrder.update({
      where: { orderNumber },
      data: {
        status: OrderStatus.COLLECTED,
        collectedAt: new Date(),
        verifiedById,
      },
    });

    await logAudit({
      actorId: verifiedById,
      action: 'MERCHANDISE_PICKUP_VERIFIED',
      entityType: 'MERCHANDISE_ORDER',
      entityId: order.id,
      newState: { status: 'COLLECTED' },
    });

    return updated;
  }

  // User's orders
  async getUserOrders(userId: string) {
    return prisma.merchandiseOrder.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            variant: { include: { product: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Admin / Executive: List all merchandise orders
  async listAllOrders(status?: OrderStatus) {
    return prisma.merchandiseOrder.findMany({
      where: status ? { status } : undefined,
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: {
          include: {
            variant: { include: { product: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Admin / Executive: Update order status for processing & fulfillment
  async updateOrderStatus(orderId: string, status: OrderStatus, updatedById: string) {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.merchandiseOrder.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!existing) throw new NotFoundError('Order not found');

      // Transactional recovery rollback: If order is cancelled or refunded, restore variant stock
      if (
        (status === OrderStatus.CANCELLED || status === OrderStatus.REFUNDED) &&
        existing.status !== OrderStatus.CANCELLED &&
        existing.status !== OrderStatus.REFUNDED
      ) {
        for (const item of existing.items) {
          await tx.$executeRawUnsafe(
            'UPDATE `MerchandiseVariant` SET `stockQuantity` = `stockQuantity` + ? WHERE `id` = ?',
            item.quantity,
            item.variantId
          );
        }
      }

      return tx.merchandiseOrder.update({
        where: { id: orderId },
        data: {
          status,
          ...(status === OrderStatus.COLLECTED ? { collectedAt: new Date() } : {}),
        },
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: {
            include: {
              variant: { include: { product: true } },
            },
          },
        },
      });
    });

    await logAudit({
      actorId: updatedById,
      action: 'UPDATE_ORDER_STATUS',
      entityType: 'MerchandiseOrder',
      entityId: orderId,
      newState: { status },
    });

    await cacheService.del('cache:merchandise:*');

    // Notify user of order progress asynchronously
    await queueService.enqueueNotification({
      userId: updated.userId,
      title: 'Order Status Updated',
      message: `Your merchandise order ${updated.orderNumber} is now ${status.replace(/_/g, ' ')}.`,
      link: '/dashboard/member',
    });

    return updated;
  }
}


import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError } from '../../shared/errors/AppError';
import { SubscriptionStatus, Role, PaymentType, PaymentStatus } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { razorpay } from '../../config/razorpay';
import crypto from 'crypto';
import { env } from '../../config/env';

export class MembershipService {
  async getPlans(includeInactive = false) {
    return prisma.membershipPlan.findMany({
      where: includeInactive
        ? undefined
        : {
            isActive: true,
            id: { in: ['plan-monthly-student', 'plan-annual-student'] },
          },
      orderBy: { price: 'asc' },
    });
  }

  async createPlan(data: {
    name: string;
    description: string;
    durationMonths: number;
    price: number;
    ticketDiscountPercent?: number;
    merchDiscountPercent?: number;
    benefits?: string;
  }) {
    const plan = await prisma.membershipPlan.create({
      data: {
        name: data.name,
        description: data.description,
        durationMonths: data.durationMonths,
        price: data.price,
        ticketDiscountPercent: data.ticketDiscountPercent || 0,
        merchDiscountPercent: data.merchDiscountPercent || 0,
        benefits: data.benefits,
        isActive: true,
      },
    });
    return plan;
  }

  async updatePlan(id: string, data: any) {
    return prisma.membershipPlan.update({
      where: { id },
      data,
    });
  }

  // Create Razorpay Order for membership dues
  async createMembershipPaymentOrder(userId: string, planId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { studentApplication: true },
    });

    if (!user) throw new NotFoundError('User not found');

    // Verification check: Must have approved student application unless President
    if (user.primaryRole !== Role.PRESIDENT) {
      if (!user.studentApplication || user.studentApplication.status !== 'APPROVED') {
        throw new BadRequestError('Student verification must be approved before purchasing membership.');
      }
    }

    const plan = await prisma.membershipPlan.findUnique({
      where: { id: planId },
    });
    if (!plan || !plan.isActive) {
      throw new NotFoundError('Membership plan not found or inactive');
    }

    const amountInPaise = Math.round(Number(plan.price) * 100);
    const receipt = `mem_${userId.slice(0, 8)}_${Date.now()}`;

    // Create Razorpay Order
    let rzpOrder: any;
    try {
      rzpOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt,
        notes: {
          userId,
          planId,
          type: 'MEMBERSHIP',
        },
      });
    } catch (rzpErr: any) {
      // In dev fallback / test
      rzpOrder = {
        id: `order_sim_${Date.now()}`,
        amount: amountInPaise,
        currency: 'INR',
        receipt,
      };
    }

    // Record pending transaction
    const transaction = await prisma.paymentTransaction.create({
      data: {
        transactionReference: receipt,
        razorpayOrderId: rzpOrder.id,
        amount: plan.price,
        currency: 'INR',
        type: PaymentType.MEMBERSHIP,
        status: PaymentStatus.CREATED,
        userId,
        metadata: { planId, planName: plan.name },
      },
    });

    return {
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: env.RAZORPAY_KEY_ID,
      transactionId: transaction.id,
      plan,
      razorpayOrder: rzpOrder,
      subscription: { id: transaction.id, planId },
    };
  }

  // Verify Razorpay payment and activate subscription
  async verifyAndActivateMembership({
    userId,
    planId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  }: {
    userId: string;
    planId?: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    // Verify signature
    const generatedSignature = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const isDev = process.env.NODE_ENV !== 'production' && razorpayOrderId.startsWith('order_sim_');
    if (!isDev && generatedSignature !== razorpaySignature) {
      throw new BadRequestError('Invalid payment signature verification failed.');
    }

    let resolvedPlanId = planId;
    if (!resolvedPlanId) {
      const tx = await prisma.paymentTransaction.findFirst({
        where: { razorpayOrderId },
      });
      if (tx && (tx.metadata as any)?.planId) {
        resolvedPlanId = (tx.metadata as any).planId;
      }
    }

    const plan = await prisma.membershipPlan.findUnique({
      where: { id: resolvedPlanId },
    });
    if (!plan) throw new NotFoundError('Plan not found');

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + plan.durationMonths);

    const subscription = await prisma.$transaction(async (tx) => {
      // Update transaction
      await tx.paymentTransaction.updateMany({
        where: { razorpayOrderId },
        data: {
          razorpayPaymentId,
          razorpaySignature,
          status: PaymentStatus.CAPTURED,
        },
      });

      // Deactivate any existing active subscriptions
      await tx.membershipSubscription.updateMany({
        where: { userId, status: SubscriptionStatus.ACTIVE },
        data: { status: SubscriptionStatus.CANCELLED },
      });

      // Create new active subscription
      const sub = await tx.membershipSubscription.create({
        data: {
          userId,
          planId: plan.id,
          startDate,
          endDate,
          status: SubscriptionStatus.ACTIVE,
        },
      });

      // Ensure user has MEMBER role assignment
      await tx.roleAssignment.upsert({
        where: { id: `member-${userId}` },
        create: {
          id: `member-${userId}`,
          userId,
          role: Role.MEMBER,
          scope: 'GLOBAL',
          reason: 'Membership subscription activated',
          isActive: true,
        },
        update: {
          isActive: true,
          expiresAt: endDate,
        },
      });

      return sub;
    });

    await logAudit({
      actorId: userId,
      action: 'MEMBERSHIP_ACTIVATED',
      entityType: 'MEMBERSHIP_SUBSCRIPTION',
      entityId: subscription.id,
      newState: { planId, endDate },
    });

    return {
      success: true,
      subscription,
      message: 'Membership subscription successfully activated!',
    };
  }

  async getMyMembership(userId: string) {
    const sub = await prisma.membershipSubscription.findFirst({
      where: { userId, status: SubscriptionStatus.ACTIVE, endDate: { gte: new Date() } },
      include: { plan: true },
      orderBy: { endDate: 'desc' },
    });
    return sub;
  }

  async getMyMembershipHistory(userId: string) {
    try {
      const subscriptions = await prisma.membershipSubscription.findMany({
        where: { userId },
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
      });
      const transactions = await prisma.paymentTransaction.findMany({
        where: { userId, type: PaymentType.MEMBERSHIP },
        orderBy: { createdAt: 'desc' },
      });
      return { subscriptions, transactions };
    } catch {
      // Fallback resilience for legacy plan references
      const subscriptions = await prisma.membershipSubscription.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
      const allPlans = await prisma.membershipPlan.findMany();
      const enrichedSubs = subscriptions.map((s) => ({
        ...s,
        plan: allPlans.find((p) => p.id === s.planId) || {
          id: s.planId,
          name: s.planId.includes('annual') ? 'Annual Membership' : 'Monthly Membership',
          price: s.planId.includes('annual') ? 2000 : 200,
          durationMonths: s.planId.includes('annual') ? 12 : 1,
        },
      }));
      const transactions = await prisma.paymentTransaction.findMany({
        where: { userId, type: PaymentType.MEMBERSHIP },
        orderBy: { createdAt: 'desc' },
      });
      return { subscriptions: enrichedSubs, transactions };
    }
  }
}

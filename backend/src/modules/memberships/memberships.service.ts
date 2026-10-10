import { prisma } from "../../infrastructure/database/prisma.client";
import {
  CreateMembershipPlanInput,
  UpdateMembershipPlanInput,
  SubscribeMembershipInput,
  QueryMembershipInput,
  CreatePaymentOrderInput,
  VerifyPaymentSignatureInput,
} from "./memberships.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { ConflictError } from "../../shared/errors/conflict-error";
import { BadRequestError } from "../../shared/errors/bad-request-error";
import { Prisma } from "@prisma/client";
import { razorpayGateway } from "../../infrastructure/payments";
import { logger } from "../../config/logger";

export class MembershipsService {
  // --- Plans Management ---

  public async createPlan(data: CreateMembershipPlanInput) {
    const existing = await prisma.membershipPlan.findUnique({
      where: { name: data.name },
    });
    if (existing) {
      throw new ConflictError("A membership plan with this name already exists");
    }

    return prisma.membershipPlan.create({
      data: {
        name: data.name,
        description: data.description,
        durationMonths: data.durationMonths,
        price: new Prisma.Decimal(data.price),
        currency: data.currency,
        isActive: data.isActive,
        perks: data.perks,
      },
    });
  }

  public async getPlans(includeInactive = false) {
    return prisma.membershipPlan.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { price: "asc" },
    });
  }

  public async getPlanById(id: string) {
    const plan = await prisma.membershipPlan.findUnique({ where: { id } });
    if (!plan) {
      throw new NotFoundError("Membership plan not found");
    }
    return plan;
  }

  public async updatePlan(id: string, data: UpdateMembershipPlanInput) {
    const existing = await prisma.membershipPlan.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Membership plan not found");
    }

    if (data.name && data.name !== existing.name) {
      const conflict = await prisma.membershipPlan.findUnique({
        where: { name: data.name },
      });
      if (conflict) {
        throw new ConflictError("Plan name already in use");
      }
    }

    return prisma.membershipPlan.update({
      where: { id },
      data: {
        ...data,
        price: data.price !== undefined ? new Prisma.Decimal(data.price) : undefined,
      },
    });
  }

  public async deletePlan(id: string) {
    const existing = await prisma.membershipPlan.findUnique({
      where: { id },
      include: { memberships: { take: 1 } },
    });
    if (!existing) {
      throw new NotFoundError("Membership plan not found");
    }

    if (existing.memberships.length > 0) {
      // Soft-delete if memberships are linked
      return prisma.membershipPlan.update({
        where: { id },
        data: { isActive: false },
      });
    }

    return prisma.membershipPlan.delete({ where: { id } });
  }

  // --- Subscriptions Management ---

  public async subscribe(data: SubscribeMembershipInput, recordedByUserId?: string) {
    const member = await prisma.member.findUnique({ where: { id: data.memberId } });
    if (!member) {
      throw new NotFoundError("Member not found");
    }

    const plan = await prisma.membershipPlan.findUnique({ where: { id: data.planId } });
    if (!plan) {
      throw new NotFoundError("Membership plan not found");
    }
    if (!plan.isActive) {
      throw new BadRequestError("This membership plan is currently inactive");
    }

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + plan.durationMonths);

    return prisma.$transaction(async (tx) => {
      let paymentId: string | undefined;

      const priceNum = Number(plan.price);
      if (priceNum > 0) {
        const paymentNumber = `PAY-${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;
        const payment = await tx.payment.create({
          data: {
            paymentNumber,
            amount: plan.price,
            currency: plan.currency,
            provider: data.paymentProvider || "MANUAL",
            status: "SUCCESS",
            referenceType: "MEMBERSHIP",
            referenceId: member.id,
            transactionRef: data.transactionRef,
          },
        });
        paymentId = payment.id;

        const txNumber = `TX-${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;
        await tx.financialTransaction.create({
          data: {
            transactionNumber: txNumber,
            type: "INCOME",
            category: "MEMBERSHIP",
            amount: plan.price,
            description: `Membership subscription: ${plan.name} for ${member.fullName}`,
            referenceType: "MEMBERSHIP",
            referenceId: member.id,
            recordedByUserId: recordedByUserId,
          },
        });
      }

      const membership = await tx.membership.create({
        data: {
          memberId: data.memberId,
          planId: data.planId,
          startDate,
          endDate,
          status: "ACTIVE",
          autoRenew: data.autoRenew || false,
          paymentId,
        },
        include: {
          plan: true,
          member: true,
        },
      });

      // Ensure member status is ACTIVE
      if (member.status !== "ACTIVE") {
        await tx.member.update({
          where: { id: member.id },
          data: { status: "ACTIVE" },
        });
      }

      return membership;
    });
  }

  public async getMemberships(query: QueryMembershipInput) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.MembershipWhereInput = {};
    if (query.memberId) {
      where.memberId = query.memberId;
    }
    if (query.status) {
      where.status = query.status;
    }

    const [items, total] = await Promise.all([
      prisma.membership.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          plan: true,
          member: { select: { id: true, fullName: true, email: true, membershipNumber: true } },
        },
      }),
      prisma.membership.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public async getMembershipById(id: string) {
    const membership = await prisma.membership.findUnique({
      where: { id },
      include: {
        plan: true,
        member: true,
      },
    });

    if (!membership) {
      throw new NotFoundError("Membership not found");
    }

    return membership;
  }

  public async renewMembership(id: string) {
    const membership = await prisma.membership.findUnique({
      where: { id },
      include: { plan: true },
    });

    if (!membership) {
      throw new NotFoundError("Membership not found");
    }

    const baseDate = membership.endDate > new Date() ? membership.endDate : new Date();
    const newEndDate = new Date(baseDate);
    newEndDate.setMonth(newEndDate.getMonth() + membership.plan.durationMonths);

    return prisma.membership.update({
      where: { id },
      data: {
        endDate: newEndDate,
        status: "ACTIVE",
      },
      include: {
        plan: true,
        member: true,
      },
    });
  }

  public async cancelMembership(id: string) {
    const membership = await prisma.membership.findUnique({ where: { id } });
    if (!membership) {
      throw new NotFoundError("Membership not found");
    }

    return prisma.membership.update({
      where: { id },
      data: { status: "CANCELLED" },
    });
  }

  // --- Razorpay Payment & Member Auto-Linking ---

  public async ensureMemberForUser(userId: string) {
    let member = await prisma.member.findUnique({
      where: { userId },
      include: {
        memberships: {
          include: { plan: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (member) return member;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError("User account not found");
    }

    // Check if member with user email exists
    member = await prisma.member.findUnique({
      where: { email: user.email },
      include: {
        memberships: {
          include: { plan: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (member) {
      return prisma.member.update({
        where: { id: member.id },
        data: { userId: user.id },
        include: {
          memberships: {
            include: { plan: true },
            orderBy: { createdAt: "desc" },
          },
        },
      });
    }

    const membershipNumber = `SSA-2026-MEMB-${Date.now().toString().slice(-4)}`;
    return prisma.member.create({
      data: {
        membershipNumber,
        fullName: user.name,
        email: user.email,
        status: "ACTIVE",
        userId: user.id,
      },
      include: {
        memberships: {
          include: { plan: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  public async getMyMembership(userId: string) {
    const member = await prisma.member.findUnique({
      where: { userId },
      include: {
        memberships: {
          include: { plan: true, payment: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!member) {
      return { member: null, activeMembership: null, memberships: [] };
    }

    const activeMembership =
      member.memberships.find(
        (m) => m.status === "ACTIVE" && new Date(m.endDate) > new Date()
      ) || member.memberships[0] || null;

    return {
      member,
      activeMembership,
      memberships: member.memberships,
    };
  }

  public async createPaymentOrder(userId: string, input: CreatePaymentOrderInput) {
    const member = await this.ensureMemberForUser(userId);

    const plan = await prisma.membershipPlan.findUnique({
      where: { id: input.planId },
    });

    if (!plan) {
      throw new NotFoundError("Membership plan not found");
    }

    if (!plan.isActive) {
      throw new BadRequestError("This membership plan is currently inactive and cannot be purchased");
    }

    const priceNum = Number(plan.price);
    if (priceNum <= 0) {
      throw new BadRequestError("Plan has zero price; use standard subscription instead");
    }

    const amountInPaise = Math.round(priceNum * 100);
    const receipt = `rcpt_${member.membershipNumber.replace(/[^a-zA-Z0-9]/g, "").slice(-8)}_${Date.now().toString().slice(-6)}`;

    const order = await razorpayGateway.createOrder({
      amountInSmallestUnit: amountInPaise,
      currency: plan.currency || "INR",
      receipt,
      notes: {
        memberId: member.id,
        planId: plan.id,
        userId,
        planName: plan.name,
        isRenewal: String(Boolean(input.isRenewal)),
      },
    });

    return {
      orderId: order.orderId,
      amount: order.amount,
      currency: order.currency,
      keyId: razorpayGateway.getKeyId(),
      plan: {
        id: plan.id,
        name: plan.name,
        price: priceNum,
        currency: plan.currency,
        durationMonths: plan.durationMonths,
      },
      member: {
        id: member.id,
        fullName: member.fullName,
        email: member.email,
        membershipNumber: member.membershipNumber,
      },
    };
  }

  public async verifyPayment(userId: string, input: VerifyPaymentSignatureInput) {
    // 1. Verify Razorpay cryptographic signature
    const isValid = razorpayGateway.verifyPaymentSignature({
      orderId: input.orderId,
      paymentId: input.paymentId,
      signature: input.signature,
    });

    if (!isValid) {
      logger.warn("Invalid Razorpay payment signature attempted", {
        orderId: input.orderId,
        paymentId: input.paymentId,
        userId,
      });
      throw new BadRequestError("Invalid payment signature verification failed");
    }

    // 2. Fetch member and plan
    const member = await this.ensureMemberForUser(userId);
    const plan = await prisma.membershipPlan.findUnique({
      where: { id: input.planId },
    });

    if (!plan) {
      throw new NotFoundError("Membership plan not found");
    }

    // 3. Idempotency Check: if this payment was already processed, return existing record
    const existingPayment = await prisma.payment.findUnique({
      where: { transactionRef: input.paymentId },
      include: {
        memberships: {
          include: { plan: true, member: true },
        },
      },
    });

    if (existingPayment) {
      logger.info("Payment already verified, returning existing record (idempotency)", {
        paymentId: input.paymentId,
      });
      const existingMembership = existingPayment.memberships[0];
      if (existingMembership) {
        return existingMembership;
      }
    }

    // 4. Atomic Prisma transaction for Payment, FinancialTransaction, and Membership
    return prisma.$transaction(async (tx) => {
      const paymentNumber = `PAY-${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;

      const payment = await tx.payment.create({
        data: {
          paymentNumber,
          amount: plan.price,
          currency: plan.currency,
          provider: "RAZORPAY",
          status: "SUCCESS",
          referenceType: "MEMBERSHIP",
          referenceId: member.id,
          transactionRef: input.paymentId,
        },
      });

      const txNumber = `TX-${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;
      await tx.financialTransaction.create({
        data: {
          transactionNumber: txNumber,
          type: "INCOME",
          category: "MEMBERSHIP",
          amount: plan.price,
          currency: plan.currency,
          description: `Membership payment: ${plan.name} for ${member.fullName} (Razorpay ID: ${input.paymentId})`,
          referenceType: "MEMBERSHIP",
          referenceId: member.id,
          recordedByUserId: userId,
        },
      });

      let membership;

      if (input.isRenewal) {
        // Find existing membership to extend
        const existingMembership = await tx.membership.findFirst({
          where: { memberId: member.id },
          orderBy: { endDate: "desc" },
        });

        if (existingMembership) {
          const baseDate =
            new Date(existingMembership.endDate) > new Date()
              ? new Date(existingMembership.endDate)
              : new Date();
          const newEndDate = new Date(baseDate);
          newEndDate.setMonth(newEndDate.getMonth() + plan.durationMonths);

          membership = await tx.membership.update({
            where: { id: existingMembership.id },
            data: {
              planId: plan.id,
              endDate: newEndDate,
              status: "ACTIVE",
              paymentId: payment.id,
            },
            include: {
              plan: true,
              member: true,
              payment: true,
            },
          });
        }
      }

      if (!membership) {
        const startDate = new Date();
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + plan.durationMonths);

        membership = await tx.membership.create({
          data: {
            memberId: member.id,
            planId: plan.id,
            startDate,
            endDate,
            status: "ACTIVE",
            autoRenew: false,
            paymentId: payment.id,
          },
          include: {
            plan: true,
            member: true,
            payment: true,
          },
        });
      }

      // Ensure Member profile is marked ACTIVE
      if (member.status !== "ACTIVE") {
        await tx.member.update({
          where: { id: member.id },
          data: { status: "ACTIVE" },
        });
      }

      logger.info("Membership successfully activated via Razorpay", {
        membershipId: membership.id,
        memberId: member.id,
        paymentId: payment.id,
        endDate: membership.endDate,
      });

      return membership;
    });
  }
}

export const membershipsService = new MembershipsService();

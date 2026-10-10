import { prisma } from "../../infrastructure/database/prisma.client";
import {
  CreateMembershipPlanInput,
  UpdateMembershipPlanInput,
  SubscribeMembershipInput,
  QueryMembershipInput,
} from "./memberships.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { ConflictError } from "../../shared/errors/conflict-error";
import { BadRequestError } from "../../shared/errors/bad-request-error";
import { Prisma } from "@prisma/client";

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

    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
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
            recordedBy: recordedByUserId,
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
}

export const membershipsService = new MembershipsService();

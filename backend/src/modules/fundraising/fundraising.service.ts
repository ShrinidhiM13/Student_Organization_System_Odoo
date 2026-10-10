import { prisma } from "../../infrastructure/database/prisma.client";
import {
  CreateFundraiserInput,
  UpdateFundraiserInput,
  DonateFundraiserInput,
} from "./fundraising.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { BadRequestError } from "../../shared/errors/bad-request-error";
import { Prisma } from "@prisma/client";

export class FundraisingService {
  public async createCampaign(data: CreateFundraiserInput) {
    return prisma.fundraiser.create({
      data: {
        title: data.title,
        description: data.description,
        targetAmount: new Prisma.Decimal(data.targetAmount),
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        endDate: new Date(data.endDate),
        coverImageUrl: data.coverImageUrl,
        status: data.status,
      },
    });
  }

  public async getCampaigns(includeAll = false) {
    const where: Prisma.FundraiserWhereInput = {};
    if (!includeAll) {
      where.status = "ACTIVE";
    }

    return prisma.fundraiser.findMany({
      where,
      orderBy: { endDate: "asc" },
      include: {
        _count: { select: { donations: true } },
      },
    });
  }

  public async getCampaignById(id: string) {
    const campaign = await prisma.fundraiser.findUnique({
      where: { id },
      include: {
        donations: {
          take: 10,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            donorName: true,
            amount: true,
            isAnonymous: true,
            message: true,
            createdAt: true,
          },
        },
      },
    });

    if (!campaign) {
      throw new NotFoundError("Fundraising campaign not found");
    }

    return {
      ...campaign,
      donations: campaign.donations.map((d: any) => ({
        ...d,
        donorName: d.isAnonymous ? "Anonymous Supporter" : d.donorName,
      })),
    };
  }

  public async updateCampaign(id: string, data: UpdateFundraiserInput) {
    const existing = await prisma.fundraiser.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Fundraising campaign not found");
    }

    return prisma.fundraiser.update({
      where: { id },
      data: {
        ...data,
        targetAmount:
          data.targetAmount !== undefined
            ? new Prisma.Decimal(data.targetAmount)
            : undefined,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
    });
  }

  public async recordDonation(
    campaignId: string,
    data: DonateFundraiserInput,
    userId?: string
  ) {
    const campaign = await prisma.fundraiser.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      throw new NotFoundError("Fundraising campaign not found");
    }

    if (campaign.status !== "ACTIVE") {
      throw new BadRequestError("This fundraising campaign is no longer active");
    }

    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const amountDecimal = new Prisma.Decimal(data.amount);

      // Increment campaign current amount
      await tx.fundraiser.update({
        where: { id: campaignId },
        data: {
          currentAmount: { increment: amountDecimal },
        },
      });

      const paymentNumber = `PAY-${Date.now().toString().slice(-6)}${Math.floor(
        100 + Math.random() * 900
      )}`;
      const payment = await tx.payment.create({
        data: {
          paymentNumber,
          amount: amountDecimal,
          provider: data.paymentProvider || "MANUAL",
          status: "SUCCESS",
          referenceType: "DONATION",
          referenceId: campaign.id,
          transactionRef: data.transactionRef,
        },
      });

      const txNumber = `TX-${Date.now().toString().slice(-6)}${Math.floor(
        100 + Math.random() * 900
      )}`;
      await tx.financialTransaction.create({
        data: {
          transactionNumber: txNumber,
          type: "INCOME",
          category: "DONATION",
          amount: amountDecimal,
          description: `Donation to ${campaign.title} by ${
            data.isAnonymous ? "Anonymous" : data.donorName
          }`,
          referenceType: "DONATION",
          referenceId: campaign.id,
          recordedBy: userId,
        },
      });

      const donation = await tx.donation.create({
        data: {
          fundraiserId: campaign.id,
          userId,
          donorName: data.donorName,
          donorEmail: data.donorEmail,
          amount: amountDecimal,
          isAnonymous: data.isAnonymous,
          message: data.message,
          paymentId: payment.id,
        },
      });

      return donation;
    });
  }
}

export const fundraisingService = new FundraisingService();

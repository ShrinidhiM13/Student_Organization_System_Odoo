import { prisma } from "../../infrastructure/database/prisma.client";

export class DashboardsService {
  public async getLeadershipStats() {
    const now = new Date();

    const [
      totalMembers,
      activeMembers,
      upcomingEvents,
      totalTicketsSold,
      incomeAgg,
      expenseAgg,
      activeFundraisers,
      totalDonationsAgg,
      openTasks,
      pendingExpenses,
    ] = await Promise.all([
      prisma.member.count(),
      prisma.member.count({ where: { status: "ACTIVE" } }),
      prisma.event.count({
        where: {
          status: "PUBLISHED",
          endTime: { gte: now },
        },
      }),
      prisma.ticket.count({ where: { status: { not: "CANCELLED" } } }),
      prisma.financialTransaction.aggregate({
        _sum: { amount: true },
        where: { type: "INCOME" },
      }),
      prisma.financialTransaction.aggregate({
        _sum: { amount: true },
        where: { type: "EXPENSE" },
      }),
      prisma.fundraiser.count({ where: { status: "ACTIVE" } }),
      prisma.donation.aggregate({
        _sum: { amount: true },
      }),
      prisma.volunteerTask.count({
        where: { status: { in: ["TODO", "IN_PROGRESS"] } },
      }),
      prisma.expense.count({ where: { status: "PENDING" } }),
    ]);

    const totalIncome = Number(incomeAgg._sum.amount || 0);
    const totalExpense = Number(expenseAgg._sum.amount || 0);

    return {
      members: {
        total: totalMembers,
        active: activeMembers,
      },
      events: {
        upcoming: upcomingEvents,
        ticketsIssued: totalTicketsSold,
      },
      finance: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
      },
      fundraising: {
        activeCampaigns: activeFundraisers,
        totalRaised: Number(totalDonationsAgg._sum.amount || 0),
      },
      operations: {
        openVolunteerTasks: openTasks,
        pendingReimbursements: pendingExpenses,
      },
    };
  }
}

export const dashboardsService = new DashboardsService();

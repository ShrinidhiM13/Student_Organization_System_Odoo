import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { fundraisingService } from "../../src/modules/fundraising/fundraising.service";
import { tasksService } from "../../src/modules/tasks/tasks.service";
import { dashboardsService } from "../../src/modules/dashboards/dashboards.service";
import { env } from "../../src/config/env";
import { Prisma } from "@prisma/client";

describe("Fundraising, Tasks & Dashboard Integration Tests", () => {
  const presidentToken = jwt.sign(
    {
      userId: "pres-1",
      email: "president@campus.edu",
      roles: ["PRESIDENT"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const memberToken = jwt.sign(
    {
      userId: "user-1",
      email: "member@campus.edu",
      roles: ["MEMBER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const validCampaignId = "11111111-1111-1111-1111-111111111111";
  const validTaskId = "22222222-2222-2222-2222-222222222222";

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Fundraising Module (/api/v1/fundraising)", () => {
    it("should allow PRESIDENT to create campaign (201)", async () => {
      vi.spyOn(fundraisingService, "createCampaign").mockResolvedValueOnce({
        id: validCampaignId,
        title: "Annual Hackathon Prize Fund",
        description: "Community-driven funding for student innovation awards.",
        targetAmount: new Prisma.Decimal(25000),
        currentAmount: new Prisma.Decimal(0),
        status: "ACTIVE",
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 86400000),
        coverImageUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post("/api/v1/fundraising/campaigns")
        .set("Authorization", `Bearer ${presidentToken}`)
        .send({
          title: "Annual Hackathon Prize Fund",
          description: "Community-driven funding for student innovation awards.",
          targetAmount: 25000,
          endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe("Annual Hackathon Prize Fund");
    });

    it("should allow public/donor to record donation (201)", async () => {
      vi.spyOn(fundraisingService, "recordDonation").mockResolvedValueOnce({
        id: "don-1",
        fundraiserId: validCampaignId,
        userId: "user-1",
        donorName: "Tech Enthusiast",
        donorEmail: "supporter@alumni.org",
        amount: new Prisma.Decimal(500),
        isAnonymous: false,
        message: "Best of luck to all teams!",
        paymentId: "pay-1",
        createdAt: new Date(),
      });

      const res = await request(app)
        .post(`/api/v1/fundraising/campaigns/${validCampaignId}/donate`)
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          donorName: "Tech Enthusiast",
          donorEmail: "supporter@alumni.org",
          amount: 500,
          message: "Best of luck to all teams!",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.donorName).toBe("Tech Enthusiast");
    });
  });

  describe("Volunteer Tasks Module (/api/v1/tasks)", () => {
    it("should allow PRESIDENT to create volunteer task (201)", async () => {
      vi.spyOn(tasksService, "createTask").mockResolvedValueOnce({
        id: validTaskId,
        title: "Set up registration booth",
        description: "Arrange badges, lanyards, and check-in tablets",
        eventId: null,
        assignedToUserId: null,
        status: "TODO",
        priority: "HIGH",
        dueDate: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        event: null,
        assignedTo: null,
      });

      const res = await request(app)
        .post("/api/v1/tasks")
        .set("Authorization", `Bearer ${presidentToken}`)
        .send({
          title: "Set up registration booth",
          description: "Arrange badges, lanyards, and check-in tablets",
          priority: "HIGH",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe("Set up registration booth");
      expect(res.body.data.priority).toBe("HIGH");
    });
  });

  describe("Dashboard Stats Module (/api/v1/dashboard/stats)", () => {
    it("should return comprehensive leadership stats for PRESIDENT (200)", async () => {
      vi.spyOn(dashboardsService, "getLeadershipStats").mockResolvedValueOnce({
        members: { total: 150, active: 140 },
        events: { upcoming: 3, ticketsIssued: 85 },
        finance: { totalIncome: 50000, totalExpense: 15000, netBalance: 35000 },
        fundraising: { activeCampaigns: 2, totalRaised: 12000 },
        operations: { openVolunteerTasks: 5, pendingReimbursements: 2 },
      });

      const res = await request(app)
        .get("/api/v1/dashboard/stats")
        .set("Authorization", `Bearer ${presidentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.members.total).toBe(150);
      expect(res.body.data.finance.netBalance).toBe(35000);
    });

    it("should reject standard member from dashboard stats (403)", async () => {
      const res = await request(app)
        .get("/api/v1/dashboard/stats")
        .set("Authorization", `Bearer ${memberToken}`);

      expect(res.status).toBe(403);
    });
  });
});

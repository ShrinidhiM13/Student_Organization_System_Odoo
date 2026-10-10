import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { membershipsService } from "../../src/modules/memberships/memberships.service";
import { env } from "../../src/config/env";
import { Prisma } from "@prisma/client";

describe("Memberships API Integration Tests", () => {
  const adminToken = jwt.sign(
    {
      userId: "admin-1",
      email: "admin@campus.edu",
      roles: ["ADMIN"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const memberToken = jwt.sign(
    {
      userId: "member-1",
      email: "member@campus.edu",
      roles: ["MEMBER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/v1/memberships/plans", () => {
    it("should allow ADMIN to create a membership plan (201)", async () => {
      vi.spyOn(membershipsService, "createPlan").mockResolvedValueOnce({
        id: "plan-uuid-1",
        name: "Annual Gold Membership",
        description: "Full access to events and discounts",
        durationMonths: 12,
        price: new Prisma.Decimal(500),
        currency: "INR",
        isActive: true,
        perks: "Free workshop entry",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post("/api/v1/memberships/plans")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Annual Gold Membership",
          description: "Full access to events and discounts",
          durationMonths: 12,
          price: 500,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Annual Gold Membership");
    });

    it("should reject plan creation by standard member (403)", async () => {
      const res = await request(app)
        .post("/api/v1/memberships/plans")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          name: "Unauthorized Plan",
          price: 100,
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/v1/memberships/plans", () => {
    it("should list active membership plans publicly (200)", async () => {
      vi.spyOn(membershipsService, "getPlans").mockResolvedValueOnce([
        {
          id: "plan-uuid-1",
          name: "Standard Student Tier",
          description: "Basic tier",
          durationMonths: 6,
          price: new Prisma.Decimal(250),
          currency: "INR",
          isActive: true,
          perks: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);

      const res = await request(app).get("/api/v1/memberships/plans");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });
  });

  describe("POST /api/v1/memberships/subscribe", () => {
    it("should allow subscribing a member to a plan (201)", async () => {
      vi.spyOn(membershipsService, "subscribe").mockResolvedValueOnce({
        id: "sub-uuid-1",
        memberId: "11111111-1111-1111-1111-111111111111",
        planId: "22222222-2222-2222-2222-222222222222",
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 3600 * 1000),
        status: "ACTIVE",
        autoRenew: false,
        paymentId: "pay-1",
        createdAt: new Date(),
        updatedAt: new Date(),
        plan: {
          id: "22222222-2222-2222-2222-222222222222",
          name: "Annual Gold",
        } as any,
        member: {
          id: "11111111-1111-1111-1111-111111111111",
          fullName: "Jane Doe",
        } as any,
      });

      const res = await request(app)
        .post("/api/v1/memberships/subscribe")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          memberId: "11111111-1111-1111-1111-111111111111",
          planId: "22222222-2222-2222-2222-222222222222",
          paymentProvider: "CASH",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("ACTIVE");
    });
  });
});

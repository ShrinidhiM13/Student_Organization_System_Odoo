import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { ticketingService } from "../../src/modules/ticketing/ticketing.service";
import { env } from "../../src/config/env";
import { Prisma } from "@prisma/client";
import { BadRequestError } from "../../src/shared/errors/bad-request-error";

describe("Ticketing API Integration Tests", () => {
  const memberToken = jwt.sign(
    {
      userId: "user-1",
      email: "student@campus.edu",
      roles: ["MEMBER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const volunteerToken = jwt.sign(
    {
      userId: "vol-1",
      email: "volunteer@campus.edu",
      roles: ["VOLUNTEER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/v1/tickets/orders", () => {
    it("should allow authenticated user to order tickets (201)", async () => {
      vi.spyOn(ticketingService, "orderTickets").mockResolvedValueOnce({
        id: "order-1",
        orderNumber: "ORD-987654",
        eventId: "11111111-1111-1111-1111-111111111111",
        userId: "user-1",
        memberId: null,
        totalAmount: new Prisma.Decimal(100),
        status: "PAID",
        paymentId: "pay-1",
        createdAt: new Date(),
        updatedAt: new Date(),
        tickets: [
          {
            id: "ticket-1",
            orderId: "order-1",
            tierId: "22222222-2222-2222-2222-222222222222",
            ticketCode: "TKT-A1B2C3D4",
            attendeeName: "Student One",
            attendeeEmail: "student@campus.edu",
            status: "ISSUED",
            checkedInAt: null,
            checkedInBy: null,
            createdAt: new Date(),
            updatedAt: new Date(),
            tier: { name: "General Admission" } as any,
          },
        ],
        event: { title: "Tech Fest" } as any,
      });

      const res = await request(app)
        .post("/api/v1/tickets/orders")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          eventId: "11111111-1111-1111-1111-111111111111",
          items: [
            {
              tierId: "22222222-2222-2222-2222-222222222222",
              quantity: 1,
              attendeeName: "Student One",
              attendeeEmail: "student@campus.edu",
            },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orderNumber).toBe("ORD-987654");
      expect(res.body.data.tickets).toHaveLength(1);
    });

    it("should reject order with invalid attendee email (422)", async () => {
      const res = await request(app)
        .post("/api/v1/tickets/orders")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          eventId: "11111111-1111-1111-1111-111111111111",
          items: [
            {
              tierId: "22222222-2222-2222-2222-222222222222",
              quantity: 1,
              attendeeName: "Student One",
              attendeeEmail: "invalid-email",
            },
          ],
        });

      expect(res.status).toBe(422);
    });
  });

  describe("GET /api/v1/tickets/my-tickets", () => {
    it("should return tickets for the authenticated user (200)", async () => {
      vi.spyOn(ticketingService, "getUserTickets").mockResolvedValueOnce([
        {
          id: "ticket-1",
          orderId: "order-1",
          tierId: "tier-1",
          ticketCode: "TKT-A1B2C3D4",
          attendeeName: "Student One",
          attendeeEmail: "student@campus.edu",
          status: "ISSUED",
          checkedInAt: null,
          checkedInBy: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          tier: { name: "General" } as any,
          order: { event: { title: "Hackathon" } } as any,
        },
      ]);

      const res = await request(app)
        .get("/api/v1/tickets/my-tickets")
        .set("Authorization", `Bearer ${memberToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].ticketCode).toBe("TKT-A1B2C3D4");
    });
  });

  describe("POST /api/v1/tickets/checkin", () => {
    it("should allow VOLUNTEER to check in attendee with valid ticket code (200)", async () => {
      vi.spyOn(ticketingService, "checkInTicket").mockResolvedValueOnce({
        id: "ticket-1",
        orderId: "order-1",
        tierId: "tier-1",
        ticketCode: "TKT-A1B2C3D4",
        attendeeName: "Student One",
        attendeeEmail: "student@campus.edu",
        status: "CHECKED_IN",
        checkedInAt: new Date(),
        checkedInBy: "vol-1",
        createdAt: new Date(),
        updatedAt: new Date(),
        tier: { name: "General" } as any,
        order: { event: { title: "Hackathon" } } as any,
      });

      const res = await request(app)
        .post("/api/v1/tickets/checkin")
        .set("Authorization", `Bearer ${volunteerToken}`)
        .send({ ticketCode: "TKT-A1B2C3D4" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("CHECKED_IN");
    });

    it("should reject check-in by standard member (403)", async () => {
      const res = await request(app)
        .post("/api/v1/tickets/checkin")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({ ticketCode: "TKT-A1B2C3D4" });

      expect(res.status).toBe(403);
    });

    it("should return 400 when duplicate check-in is attempted", async () => {
      vi.spyOn(ticketingService, "checkInTicket").mockRejectedValueOnce(
        new BadRequestError("Ticket already checked in on 2026-10-10T15:00:00.000Z")
      );

      const res = await request(app)
        .post("/api/v1/tickets/checkin")
        .set("Authorization", `Bearer ${volunteerToken}`)
        .send({ ticketCode: "TKT-A1B2C3D4" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("BAD_REQUEST");
    });
  });
});

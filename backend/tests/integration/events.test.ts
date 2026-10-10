import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { eventsService } from "../../src/modules/events/events.service";
import { env } from "../../src/config/env";
import { Prisma } from "@prisma/client";

describe("Events API Integration Tests", () => {
  const eventManagerToken = jwt.sign(
    {
      userId: "manager-1",
      email: "events@campus.edu",
      roles: ["EVENT_MANAGER"],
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

  describe("POST /api/v1/events", () => {
    it("should allow EVENT_MANAGER to create an event (201)", async () => {
      const startTime = new Date(Date.now() + 86400000).toISOString();
      const endTime = new Date(Date.now() + 172800000).toISOString();

      vi.spyOn(eventsService, "createEvent").mockResolvedValueOnce({
        id: "event-uuid-1",
        title: "Annual Tech Symposium",
        description: "Hands-on workshops, keynotes, and student competitions.",
        category: "WORKSHOP",
        venue: "Main Auditorium",
        address: "Campus North Wing",
        isOnline: false,
        meetingUrl: null,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        capacity: 250,
        status: "PUBLISHED",
        coverImageUrl: "https://example.com/banner.jpg",
        registrationDeadline: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post("/api/v1/events")
        .set("Authorization", `Bearer ${eventManagerToken}`)
        .send({
          title: "Annual Tech Symposium",
          description: "Hands-on workshops, keynotes, and student competitions.",
          category: "WORKSHOP",
          venue: "Main Auditorium",
          startTime,
          endTime,
          capacity: 250,
          status: "PUBLISHED",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe("Annual Tech Symposium");
    });

    it("should reject event creation when endTime is before startTime (422)", async () => {
      const now = Date.now();
      const startTime = new Date(now + 86400000).toISOString();
      const endTime = new Date(now + 3600000).toISOString(); // before startTime!

      const res = await request(app)
        .post("/api/v1/events")
        .set("Authorization", `Bearer ${eventManagerToken}`)
        .send({
          title: "Invalid Times Event",
          description: "This event has an end time before start time.",
          startTime,
          endTime,
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it("should reject creation by regular member (403)", async () => {
      const startTime = new Date(Date.now() + 86400000).toISOString();
      const endTime = new Date(Date.now() + 172800000).toISOString();

      const res = await request(app)
        .post("/api/v1/events")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          title: "Unauthorized Event",
          description: "A description of unauthorized event.",
          startTime,
          endTime,
        });

      expect(res.status).toBe(403);
    });
  });

  describe("POST /api/v1/events/:id/tiers", () => {
    it("should allow EVENT_MANAGER to add ticket tier to event (201)", async () => {
      vi.spyOn(eventsService, "addTicketTier").mockResolvedValueOnce({
        id: "tier-1",
        eventId: "11111111-1111-1111-1111-111111111111",
        name: "Early Bird",
        description: "Discounted access",
        price: new Prisma.Decimal(100),
        capacity: 50,
        availableCount: 50,
        maxPerUser: 2,
        isActive: true,
        salesStart: null,
        salesEnd: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post("/api/v1/events/11111111-1111-1111-1111-111111111111/tiers")
        .set("Authorization", `Bearer ${eventManagerToken}`)
        .send({
          name: "Early Bird",
          price: 100,
          capacity: 50,
          maxPerUser: 2,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Early Bird");
    });
  });
});

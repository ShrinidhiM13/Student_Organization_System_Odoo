import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { membersService } from "../../src/modules/members/members.service";
import { env } from "../../src/config/env";

describe("Members API Integration Tests", () => {
  const adminToken = jwt.sign(
    {
      userId: "admin-1",
      email: "admin@campus.edu",
      roles: ["ADMIN"],
      permissions: ["members.manage"],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const regularMemberToken = jwt.sign(
    {
      userId: "user-42",
      email: "student@campus.edu",
      roles: ["MEMBER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/v1/members", () => {
    it("should allow ADMIN to create a member profile (201)", async () => {
      vi.spyOn(membersService, "createMember").mockResolvedValueOnce({
        id: "mem-uuid-1",
        membershipNumber: "MEM-123456",
        fullName: "Jane Doe",
        email: "jane@campus.edu",
        phone: "+1-555-0144",
        studentId: "STU-2026-001",
        department: "Computer Science",
        yearOfStudy: 3,
        emergencyContact: "+1-555-0999",
        notes: null,
        status: "ACTIVE",
        userId: "user-42",
        joinDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post("/api/v1/members")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          fullName: "Jane Doe",
          email: "jane@campus.edu",
          department: "Computer Science",
          yearOfStudy: 3,
          studentId: "STU-2026-001",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.fullName).toBe("Jane Doe");
      expect(res.body.data.membershipNumber).toBe("MEM-123456");
    });

    it("should reject creation by unprivileged MEMBER (403)", async () => {
      const res = await request(app)
        .post("/api/v1/members")
        .set("Authorization", `Bearer ${regularMemberToken}`)
        .send({
          fullName: "Jane Doe",
          email: "jane@campus.edu",
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it("should reject creation with invalid email schema (422)", async () => {
      const res = await request(app)
        .post("/api/v1/members")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          fullName: "Jane Doe",
          email: "not-an-email",
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/v1/members/me", () => {
    it("should return the authenticated user's own profile (200)", async () => {
      vi.spyOn(membersService, "getMemberByUserId").mockResolvedValueOnce({
        id: "mem-uuid-1",
        membershipNumber: "MEM-123456",
        fullName: "Jane Doe",
        email: "jane@campus.edu",
        phone: null,
        studentId: "STU-2026-001",
        department: "Computer Science",
        yearOfStudy: 3,
        status: "ACTIVE",
        emergencyContact: null,
        notes: null,
        userId: "user-42",
        joinDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        memberships: [],
      });

      const res = await request(app)
        .get("/api/v1/members/me")
        .set("Authorization", `Bearer ${regularMemberToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe("jane@campus.edu");
    });
  });

  describe("GET /api/v1/members", () => {
    it("should list members with pagination (200)", async () => {
      vi.spyOn(membersService, "getMembers").mockResolvedValueOnce({
        items: [
          {
            id: "mem-uuid-1",
            membershipNumber: "MEM-123456",
            fullName: "Jane Doe",
            email: "jane@campus.edu",
            phone: null,
            studentId: "STU-2026-001",
            department: "Computer Science",
            yearOfStudy: 3,
            status: "ACTIVE",
            emergencyContact: null,
            notes: null,
            userId: "user-42",
            joinDate: new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
            memberships: [],
          },
        ],
        pagination: {
          total: 1,
          page: 1,
          limit: 20,
          totalPages: 1,
        },
      });

      const res = await request(app)
        .get("/api/v1/members?department=Computer Science")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items).toHaveLength(1);
    });
  });
});

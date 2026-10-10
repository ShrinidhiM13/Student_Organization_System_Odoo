import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { organizationService } from "../../src/modules/organization/organization.service";
import { env } from "../../src/config/env";

describe("Organization Profile Integration Tests (Single-Organization)", () => {
  const adminToken = jwt.sign(
    {
      userId: "admin-1",
      email: "admin@campus.edu",
      roles: ["ADMIN"],
      permissions: ["organization.update"],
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

  describe("GET /api/v1/organization", () => {
    it("should return the organization profile successfully (200)", async () => {
      vi.spyOn(organizationService, "getProfile").mockResolvedValueOnce({
        id: "default",
        name: "Skyline Student Organization",
        code: "SOS-2026",
        description: "Official campus student org",
        email: "contact@skyline.org",
        phone: "+1-555-0199",
        website: "https://skyline.org",
        logoUrl: "https://skyline.org/logo.png",
        university: "Skyline University",
        address: "Student Center Rm 204",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app).get("/api/v1/organization");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Skyline Student Organization");
      expect(res.body.data.code).toBe("SOS-2026");
    });
  });

  describe("PUT /api/v1/organization", () => {
    it("should reject unauthenticated request (401)", async () => {
      const res = await request(app)
        .put("/api/v1/organization")
        .send({ name: "Updated Org Name" });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("UNAUTHORIZED");
    });

    it("should reject standard member without ADMIN or PRESIDENT role (403)", async () => {
      const res = await request(app)
        .put("/api/v1/organization")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({ name: "Hacked Org Name" });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("FORBIDDEN");
    });

    it("should reject update with invalid email (422)", async () => {
      const res = await request(app)
        .put("/api/v1/organization")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ email: "invalid-email-format" });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should allow ADMIN to update organization profile successfully (200)", async () => {
      vi.spyOn(organizationService, "updateProfile").mockResolvedValueOnce({
        id: "default",
        name: "Updated Student Organization",
        code: "SOS-NEW",
        description: "Updated description",
        email: "info@skyline.edu",
        phone: "+1-555-0100",
        website: "https://skyline.edu",
        logoUrl: "https://skyline.edu/logo.png",
        university: "Skyline University",
        address: "Campus Bldg 1",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .put("/api/v1/organization")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Student Organization",
          code: "SOS-NEW",
          email: "info@skyline.edu",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Updated Student Organization");
      expect(res.body.data.code).toBe("SOS-NEW");
    });
  });
});

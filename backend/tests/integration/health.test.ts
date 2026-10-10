import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../../src/app";
import * as dbClient from "../../src/infrastructure/database/prisma.client";

describe("Health & Readiness Endpoints Integration Tests", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("GET /api/v1/health should return 200 with status ok and metadata", async () => {
    const res = await request(app).get("/api/v1/health");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
    expect(res.body.data.version).toBe("1.0.0");
    expect(res.body.data.timestamp).toBeDefined();
    expect(res.body.data.uptime).toBeTypeOf("number");
  });

  it("GET /api/v1/health/live should return 200 alive", async () => {
    const res = await request(app).get("/api/v1/health/live");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("alive");
  });

  it("GET /api/v1/health/ready should return 200 when database is healthy", async () => {
    vi.spyOn(dbClient, "checkDatabaseHealth").mockResolvedValueOnce({
      healthy: true,
      latencyMs: 5,
    });

    const res = await request(app).get("/api/v1/health/ready");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ready");
    expect(res.body.data.database).toBe("connected");
  });

  it("GET /api/v1/health/ready should return 503 when database is unhealthy", async () => {
    vi.spyOn(dbClient, "checkDatabaseHealth").mockResolvedValueOnce({
      healthy: false,
      error: "Connection refused",
    });

    const res = await request(app).get("/api/v1/health/ready");

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("SERVICE_UNAVAILABLE");
    expect(res.body.requestId).toBeDefined();
  });
});

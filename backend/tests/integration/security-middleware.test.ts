import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../src/app";

describe("Security & Middleware Integration Tests", () => {
  it("should generate and return X-Request-Id header if not provided", async () => {
    const res = await request(app).get("/api/v1/health");

    expect(res.headers["x-request-id"]).toBeDefined();
    expect(res.headers["x-request-id"].length).toBeGreaterThan(10);
  });

  it("should preserve existing X-Request-Id header when sent by client", async () => {
    const customRequestId = "client-req-999888";
    const res = await request(app)
      .get("/api/v1/health")
      .set("X-Request-Id", customRequestId);

    expect(res.headers["x-request-id"]).toBe(customRequestId);
  });

  it("should include Helmet security headers in responses", async () => {
    const res = await request(app).get("/api/v1/health");

    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
  });

  it("should handle CORS preflight OPTIONS requests gracefully", async () => {
    const res = await request(app)
      .options("/api/v1/health")
      .set("Origin", "http://localhost:3000")
      .set("Access-Control-Request-Method", "GET");

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe(
      "http://localhost:3000"
    );
  });
});

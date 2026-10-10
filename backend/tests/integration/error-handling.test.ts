import { describe, it, expect } from "vitest";
import request from "supertest";
import express from "express";
import { z } from "zod";
import app from "../../src/app";
import { validateRequest } from "../../src/shared/middleware/validate.middleware";
import { errorHandlerMiddleware } from "../../src/shared/middleware/error-handler.middleware";

describe("Error Handling Integration Tests", () => {
  it("should return uniform 404 response for non-existent routes", async () => {
    const res = await request(app).get("/api/v1/non-existent-route");

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBe("NOT_FOUND");
    expect(res.body.error.message).toContain("Endpoint 'GET /api/v1/non-existent-route' not found");
    expect(res.body.requestId).toBeDefined();
  });

  it("should handle malformed JSON syntax errors with 400 Bad Request", async () => {
    const res = await request(app)
      .post("/api/v1/health")
      .set("Content-Type", "application/json")
      .send('{"invalidJson": ');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("BAD_REQUEST");
    expect(res.body.error.message).toContain("Malformed JSON payload");
  });

  it("should reject invalid request bodies via validateRequest with 422 and details", async () => {
    const testApp = express();
    testApp.use(express.json());

    const sampleSchema = z.object({
      email: z.string().email(),
      age: z.number().min(18),
    });

    testApp.post(
      "/test-validation",
      validateRequest({ body: sampleSchema }),
      (_req, res) => {
        res.json({ success: true });
      }
    );
    testApp.use(errorHandlerMiddleware);

    const res = await request(testApp).post("/test-validation").send({
      email: "invalid-email-address",
      age: 15,
    });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details).toHaveLength(2);
    expect(res.body.error.details.some((d: { field: string }) => d.field === "email")).toBe(true);
    expect(res.body.error.details.some((d: { field: string }) => d.field === "age")).toBe(true);
  });
});

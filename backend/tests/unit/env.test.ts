import { describe, it, expect } from "vitest";
import { parseEnv } from "../../src/config/env";

describe("Environment Configuration Unit Tests", () => {
  const validBaseEnv = {
    NODE_ENV: "test",
    PORT: "5000",
    API_PREFIX: "/api/v1",
    DATABASE_URL: "mysql://user:pass@localhost:3306/test_db",
    ALLOWED_ORIGINS: "http://localhost:3000,http://localhost:5173",
  };

  it("should successfully parse valid environment variables", () => {
    const config = parseEnv(validBaseEnv);
    expect(config.NODE_ENV).toBe("test");
    expect(config.PORT).toBe(5000);
    expect(config.API_PREFIX).toBe("/api/v1");
    expect(config.isTest).toBe(true);
    expect(config.isProduction).toBe(false);
    expect(config.allowedOriginsArray).toContain("http://localhost:3000");
  });

  it("should throw an error when DATABASE_URL is missing", () => {
    const invalidEnv = { ...validBaseEnv };
    delete (invalidEnv as Record<string, unknown>).DATABASE_URL;

    expect(() => parseEnv(invalidEnv)).toThrowError(/DATABASE_URL/);
  });

  it("should throw an error when PORT is not a valid port number", () => {
    const invalidEnv = { ...validBaseEnv, PORT: "999999" };
    expect(() => parseEnv(invalidEnv)).toThrowError(/PORT/);
  });

  it("should default API_PREFIX with leading slash if omitted", () => {
    const customEnv = { ...validBaseEnv, API_PREFIX: "v2" };
    const config = parseEnv(customEnv);
    expect(config.API_PREFIX).toBe("/v2");
  });
});

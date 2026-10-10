import { describe, it, expect, beforeEach } from "vitest";
import { TokenBlocklist } from "../../src/infrastructure/security/token-blocklist";

describe("TokenBlocklist Unit Tests", () => {
  let blocklist: TokenBlocklist;

  beforeEach(() => {
    blocklist = new TokenBlocklist();
  });

  it("should report unrevoked token as false", async () => {
    const isRevoked = await blocklist.isTokenRevoked("sample.valid.jwt.token");
    expect(isRevoked).toBe(false);
  });

  it("should report revoked token as true once revoked", async () => {
    const token = "sample.to.revoke.jwt.token";
    await blocklist.revokeToken(token);

    const isRevoked = await blocklist.isTokenRevoked(token);
    expect(isRevoked).toBe(true);
  });
});

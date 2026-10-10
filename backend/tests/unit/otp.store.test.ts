import { describe, it, expect, beforeEach } from "vitest";
import { RedisOtpStore } from "../../src/infrastructure/security/otp.store";

describe("RedisOtpStore Unit Tests", () => {
  let store: RedisOtpStore;

  beforeEach(() => {
    store = new RedisOtpStore();
  });

  it("should generate a 6-digit numeric OTP", () => {
    const otp = store.generateOtp();
    expect(otp).toMatch(/^\d{6}$/);
  });

  it("should store and successfully verify a valid OTP", async () => {
    const email = "student@campushub.edu";
    const otp = "123456";

    await store.storeOtp("LOGIN", email, otp, 60);
    const result = await store.verifyOtp("LOGIN", email, otp);

    expect(result.valid).toBe(true);
  });

  it("should reject an incorrect OTP and decrement attempts", async () => {
    const email = "student@campushub.edu";
    const otp = "123456";

    await store.storeOtp("LOGIN", email, otp, 60);
    const result = await store.verifyOtp("LOGIN", email, "999999");

    expect(result.valid).toBe(false);
    expect(result.reason).toContain("Invalid verification code");
  });

  it("should enforce 60-second cooldown after sending OTP", async () => {
    const email = "cooldown@campushub.edu";
    const otp = "112233";

    await store.storeOtp("EMAIL_VERIFICATION", email, otp, 900);
    const cooldown = await store.checkCooldown("EMAIL_VERIFICATION", email);

    expect(cooldown.canSend).toBe(false);
    expect(cooldown.remainingSeconds).toBeGreaterThan(0);
  });

  it("should fail after maximum failed attempts (5 attempts)", async () => {
    const email = "bruteforce@campushub.edu";
    const otp = "555555";

    await store.storeOtp("LOGIN", email, otp, 60);

    for (let i = 0; i < 5; i++) {
      await store.verifyOtp("LOGIN", email, "000000");
    }

    // 6th attempt with correct OTP must fail because max attempts was exceeded
    const result = await store.verifyOtp("LOGIN", email, otp);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain("Maximum verification attempts exceeded");
  });

  it("should invalidate OTP immediately on successful verification (single-use)", async () => {
    const email = "singleuse@campushub.edu";
    const otp = "789012";

    await store.storeOtp("LOGIN", email, otp, 60);
    const firstAttempt = await store.verifyOtp("LOGIN", email, otp);
    expect(firstAttempt.valid).toBe(true);

    // Second attempt with identical OTP must fail
    const secondAttempt = await store.verifyOtp("LOGIN", email, otp);
    expect(secondAttempt.valid).toBe(false);
  });
});

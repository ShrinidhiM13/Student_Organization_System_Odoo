import { describe, it, expect, vi, beforeEach } from "vitest";
import { SmtpEmailService } from "../../src/infrastructure/email/smtp.email";

describe("SmtpEmailService Unit Tests", () => {
  let service: SmtpEmailService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new SmtpEmailService();
  });

  it("should be available in test environment", () => {
    expect(service.isAvailable()).toBe(true);
  });

  it("should skip actual network sending in test environment and return a mock messageId", async () => {
    const result = await service.sendEmail({
      to: "student@campushub.edu",
      subject: "Test Subject",
      html: "<p>Hello</p>",
    });

    expect(result).toHaveProperty("messageId");
    expect(result.messageId).toMatch(/^test-/);
  });

  it("should send verification OTP email formatted properly", async () => {
    const result = await service.sendVerificationOtpEmail(
      "student@campushub.edu",
      "123456",
      15
    );

    expect(result).toHaveProperty("messageId");
    expect(result.messageId).toMatch(/^test-/);
  });

  it("should send password reset OTP email formatted properly", async () => {
    const result = await service.sendPasswordResetOtpEmail(
      "student@campushub.edu",
      "654321",
      15
    );

    expect(result).toHaveProperty("messageId");
    expect(result.messageId).toMatch(/^test-/);
  });

  it("should verify connection successfully in test environment", async () => {
    const isConnected = await service.verifyConnection();
    expect(isConnected).toBe(true);
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import crypto from "crypto";
import { RazorpayService } from "../../src/infrastructure/payments/razorpay.service";

describe("RazorpayService Unit Tests", () => {
  let service: RazorpayService;

  beforeEach(() => {
    vi.restoreAllMocks();
    service = new RazorpayService();
  });

  describe("availability", () => {
    it("should report availability based on configured credentials", () => {
      expect(typeof service.isAvailable()).toBe("boolean");
      if (service.isAvailable()) {
        expect(service.getKeyId()).toBeDefined();
      }
    });
  });

  describe("verifyPaymentSignature", () => {
    it("should return false when fields are missing", () => {
      expect(
        service.verifyPaymentSignature({
          orderId: "",
          paymentId: "pay_123",
          signature: "sig_123",
        })
      ).toBe(false);

      expect(
        service.verifyPaymentSignature({
          orderId: "order_123",
          paymentId: "",
          signature: "sig_123",
        })
      ).toBe(false);

      expect(
        service.verifyPaymentSignature({
          orderId: "order_123",
          paymentId: "pay_123",
          signature: "",
        })
      ).toBe(false);
    });

    it("should correctly verify a valid HMAC SHA256 signature", () => {
      // Create a test instance with known secret
      const testService = new RazorpayService();
      const secret = (testService as any).keySecret;
      if (!secret) return; // Skip if no secret in env

      const orderId = "order_unit_test_999";
      const paymentId = "pay_unit_test_888";
      const payload = `${orderId}|${paymentId}`;
      const validSignature = crypto
        .createHmac("sha256", secret)
        .update(payload)
        .digest("hex");

      const result = testService.verifyPaymentSignature({
        orderId,
        paymentId,
        signature: validSignature,
      });

      expect(result).toBe(true);
    });

    it("should reject a tampered or invalid signature", () => {
      const testService = new RazorpayService();
      const result = testService.verifyPaymentSignature({
        orderId: "order_unit_test_999",
        paymentId: "pay_unit_test_888",
        signature: "0000000000000000000000000000000000000000000000000000000000000000",
      });

      expect(result).toBe(false);
    });
  });
});

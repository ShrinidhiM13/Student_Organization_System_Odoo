import crypto from "crypto";
import { env } from "../../config/env";
import { logger } from "../../config/logger";
import {
  CreateOrderParams,
  IPaymentGateway,
  PaymentOrderResult,
} from "./payment.interface";

export class RazorpayService implements IPaymentGateway {
  private keyId?: string;
  private keySecret?: string;
  private baseUrl = "https://api.razorpay.com/v1";

  constructor() {
    this.keyId = env.RAZORPAY_KEY_ID;
    this.keySecret = env.RAZORPAY_KEY_SECRET;
  }

  public isAvailable(): boolean {
    return Boolean(this.keyId && this.keySecret);
  }

  public getKeyId(): string {
    if (!this.keyId) {
      throw new Error("Razorpay Key ID is not configured on the server");
    }
    return this.keyId;
  }

  public async createOrder(params: CreateOrderParams): Promise<PaymentOrderResult> {
    if (!this.isAvailable()) {
      throw new Error("Razorpay gateway is not configured on this server");
    }

    const authHeader = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");

    const payload = {
      amount: Math.round(params.amountInSmallestUnit),
      currency: params.currency || "INR",
      receipt: params.receipt,
      notes: params.notes || {},
    };

    logger.info("Creating Razorpay order", {
      receipt: params.receipt,
      amount: payload.amount,
      currency: payload.currency,
    });

    try {
      const response = await fetch(`${this.baseUrl}/orders`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as any;

      if (!response.ok || !data.id) {
        const errorMsg = data?.error?.description || "Failed to create order with Razorpay";
        logger.error("Razorpay order creation failed", {
          status: response.status,
          error: errorMsg,
        });
        throw new Error(errorMsg);
      }

      logger.info("Razorpay order successfully created", {
        orderId: data.id,
        amount: data.amount,
        currency: data.currency,
      });

      return {
        orderId: data.id,
        amount: data.amount,
        currency: data.currency,
        status: data.status,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Unexpected error occurred while contacting payment gateway");
    }
  }

  public verifyPaymentSignature(params: {
    orderId: string;
    paymentId: string;
    signature: string;
  }): boolean {
    if (!this.keySecret) {
      logger.error("Cannot verify Razorpay signature: RAZORPAY_KEY_SECRET is not configured");
      return false;
    }

    if (!params.orderId || !params.paymentId || !params.signature) {
      return false;
    }

    try {
      const payload = `${params.orderId}|${params.paymentId}`;
      const expectedSignature = crypto
        .createHmac("sha256", this.keySecret)
        .update(payload)
        .digest("hex");

      const expectedBuffer = Buffer.from(expectedSignature, "utf8");
      const actualBuffer = Buffer.from(params.signature, "utf8");

      if (expectedBuffer.length !== actualBuffer.length) {
        return false;
      }

      return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
    } catch (err) {
      logger.error("Error during Razorpay signature verification", {
        error: err instanceof Error ? err.message : String(err),
      });
      return false;
    }
  }

  public verifyWebhookSignature(rawBody: string | Buffer, signature: string): boolean {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || this.keySecret;
    if (!webhookSecret) {
      logger.error("Cannot verify webhook signature: Webhook secret not configured");
      return false;
    }

    try {
      const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

      const expectedBuffer = Buffer.from(expectedSignature, "utf8");
      const actualBuffer = Buffer.from(signature, "utf8");

      if (expectedBuffer.length !== actualBuffer.length) {
        return false;
      }

      return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
    } catch (err) {
      logger.error("Error during Razorpay webhook verification", {
        error: err instanceof Error ? err.message : String(err),
      });
      return false;
    }
  }
}

export const razorpayGateway = new RazorpayService();

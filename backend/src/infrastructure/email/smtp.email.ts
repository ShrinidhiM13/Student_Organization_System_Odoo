import nodemailer, { Transporter } from "nodemailer";
import { IEmailProvider, SendEmailPayload } from "./email.interface";
import { env } from "../../config/env";
import { logger } from "../../config/logger";

export class SmtpEmailService implements IEmailProvider {
  private transporter: Transporter | null = null;

  constructor() {
    if (this.isConfigured() && !env.isTest) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT || 465,
        secure: env.SMTP_SECURE,
        auth:
          env.SMTP_USER && env.SMTP_PASSWORD
            ? {
                user: env.SMTP_USER,
                pass: env.SMTP_PASSWORD,
              }
            : undefined,
      });
    }
  }

  public isConfigured(): boolean {
    return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD);
  }

  public isAvailable(): boolean {
    return this.isConfigured() || env.isTest;
  }

  public async verifyConnection(): Promise<boolean> {
    if (env.isTest) {
      return true;
    }

    if (!this.transporter) {
      logger.warn("SMTP email transporter is not configured or uninitialized");
      return false;
    }

    try {
      await this.transporter.verify();
      logger.info("SMTP email transporter verified successfully", {
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE,
        user: env.SMTP_USER,
      });
      return true;
    } catch (error) {
      logger.error("Failed to connect to SMTP server", {
        error: error instanceof Error ? error.message : "Unknown SMTP error",
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
      });
      return false;
    }
  }

  public async sendEmail(payload: SendEmailPayload): Promise<{ messageId: string }> {
    const from = payload.from || env.SMTP_FROM || "noreply@campushub.edu";

    if (env.isTest) {
      logger.debug("Email delivery skipped in test environment", {
        to: payload.to,
        subject: payload.subject,
      });
      return { messageId: `test-${Date.now()}` };
    }

    if (!this.transporter) {
      logger.warn(
        "SMTP is not configured. Email will be logged only.",
        {
          to: payload.to,
          subject: payload.subject,
        }
      );
      return { messageId: `mock-${Date.now()}` };
    }

    try {
      const info = await this.transporter.sendMail({
        from,
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
      });

      logger.info("Email delivered successfully", {
        messageId: info.messageId,
        to: payload.to,
        subject: payload.subject,
      });

      return { messageId: info.messageId };
    } catch (error) {
      logger.error("Failed to deliver email through SMTP", {
        error: error instanceof Error ? error.message : "Unknown SMTP error",
        to: payload.to,
      });
      throw error;
    }
  }

  public async sendVerificationOtpEmail(
    to: string,
    otp: string,
    expiryMinutes = 15
  ): Promise<{ messageId: string }> {
    const subject = "Verify your Student Organization System Account";
    const text = `Your verification code is: ${otp}. It will expire in ${expiryMinutes} minutes. Do not share this code with anyone.`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e293b; margin-top: 0;">Email Verification</h2>
        <p style="color: #475569; font-size: 16px;">Welcome to the Student Organization System! Please use the verification code below to activate your account.</p>
        <div style="margin: 28px 0; text-align: center;">
          <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f1f5f9; color: #0f172a; border-radius: 6px; border: 1px dashed #cbd5e1;">
            ${otp}
          </span>
        </div>
        <p style="color: #64748b; font-size: 14px;">This code expires in <strong>${expiryMinutes} minutes</strong>.</p>
        <p style="color: #ef4444; font-size: 13px; margin-top: 20px;"><strong>Security notice:</strong> Never share this code with anyone. System administrators will never ask for your verification code.</p>
      </div>
    `;

    return this.sendEmail({ to, subject, text, html });
  }

  public async sendPasswordResetOtpEmail(
    to: string,
    otp: string,
    expiryMinutes = 15
  ): Promise<{ messageId: string }> {
    const subject = "Password Reset Code — Student Organization System";
    const text = `Your password reset code is: ${otp}. It will expire in ${expiryMinutes} minutes. If you did not request a password reset, ignore this message.`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e293b; margin-top: 0;">Password Reset Request</h2>
        <p style="color: #475569; font-size: 16px;">We received a request to reset your password. Use the verification code below to proceed.</p>
        <div style="margin: 28px 0; text-align: center;">
          <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #fef2f2; color: #991b1b; border-radius: 6px; border: 1px dashed #fca5a5;">
            ${otp}
          </span>
        </div>
        <p style="color: #64748b; font-size: 14px;">This code expires in <strong>${expiryMinutes} minutes</strong>.</p>
        <p style="color: #64748b; font-size: 13px;">If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    `;

    return this.sendEmail({ to, subject, text, html });
  }
}

export const emailService: IEmailProvider = new SmtpEmailService();

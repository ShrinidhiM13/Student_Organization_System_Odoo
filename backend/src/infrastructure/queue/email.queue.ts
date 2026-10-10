import { getRedisClient, isRedisConnected } from "../cache/redis.client";
import { emailService } from "../email";
import { env } from "../../config/env";
import { logger } from "../../config/logger";
import { IQueueProvider, JobOptions } from "./queue.interface";

export type EmailJobType =
  | "VERIFICATION_OTP"
  | "LOGIN_OTP"
  | "PASSWORD_RESET_OTP"
  | "CUSTOM_EMAIL";

export interface EmailJobPayload {
  id: string;
  type: EmailJobType;
  to: string;
  otp?: string;
  expiryMinutes?: number;
  subject?: string;
  html?: string;
  attempts: number;
  maxAttempts: number;
  createdAt: number;
}

export class EmailQueueService implements IQueueProvider {
  private readonly queueKey = "app:queue:email";
  private isProcessing = false;
  private workerTimer: NodeJS.Timeout | null = null;
  private readonly inMemoryQueue: EmailJobPayload[] = [];

  constructor() {
    if (!env.isTest) {
      this.startWorker();
    }
  }

  public isAvailable(): boolean {
    return isRedisConnected() || env.isTest;
  }

  public async addJob<T = unknown>(
    _queueName: string,
    jobName: string,
    data: T,
    options?: JobOptions
  ): Promise<string> {
    const payload = data as Partial<EmailJobPayload>;
    const jobId = payload.id || `email-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const job: EmailJobPayload = {
      id: jobId,
      type: (payload.type || jobName) as EmailJobType,
      to: payload.to || "",
      otp: payload.otp,
      expiryMinutes: payload.expiryMinutes || 15,
      subject: payload.subject,
      html: payload.html,
      attempts: 0,
      maxAttempts: options?.attempts || 3,
      createdAt: Date.now(),
    };

    if (env.isTest) {
      // In test mode, execute synchronously or mock
      logger.debug("Test mode: dispatching email queue job directly", { jobId, type: job.type });
      return jobId;
    }

    const client = getRedisClient();
    if (client && isRedisConnected()) {
      try {
        await client.rpush(this.queueKey, JSON.stringify(job));
        logger.debug("Email job enqueued to Redis list", { jobId, type: job.type, to: job.to });
        return jobId;
      } catch (error) {
        logger.warn("Failed to push email job to Redis, using in-memory queue", { error });
      }
    }

    this.inMemoryQueue.push(job);
    return jobId;
  }

  public async closeAll(): Promise<void> {
    this.stopWorker();
  }

  /**
   * Helper: Enqueue email verification OTP
   */
  public async enqueueVerificationOtp(
    to: string,
    otp: string,
    expiryMinutes = 15
  ): Promise<string> {
    return this.addJob("email", "VERIFICATION_OTP", {
      type: "VERIFICATION_OTP",
      to,
      otp,
      expiryMinutes,
    });
  }

  /**
   * Helper: Enqueue login OTP
   */
  public async enqueueLoginOtp(
    to: string,
    otp: string,
    expiryMinutes = 15
  ): Promise<string> {
    return this.addJob("email", "LOGIN_OTP", {
      type: "LOGIN_OTP",
      to,
      otp,
      expiryMinutes,
    });
  }

  /**
   * Helper: Enqueue password reset OTP
   */
  public async enqueuePasswordResetOtp(
    to: string,
    otp: string,
    expiryMinutes = 15
  ): Promise<string> {
    return this.addJob("email", "PASSWORD_RESET_OTP", {
      type: "PASSWORD_RESET_OTP",
      to,
      otp,
      expiryMinutes,
    });
  }

  /**
   * Background Worker: continuously processes queued jobs
   */
  public startWorker(pollIntervalMs = 1000): void {
    if (this.workerTimer) return;

    this.workerTimer = setInterval(() => {
      if (!this.isProcessing) {
        this.processNextJob().catch((err: Error) => {
          logger.error("Error in email background worker", { error: err.message });
        });
      }
    }, pollIntervalMs);

    this.workerTimer.unref();
  }

  public stopWorker(): void {
    if (this.workerTimer) {
      clearInterval(this.workerTimer);
      this.workerTimer = null;
    }
  }

  public async processNextJob(): Promise<boolean> {
    this.isProcessing = true;
    let rawJob: string | null = null;
    let job: EmailJobPayload | null = null;

    try {
      const client = getRedisClient();
      if (client && isRedisConnected()) {
        rawJob = await client.lpop(this.queueKey);
      } else if (this.inMemoryQueue.length > 0) {
        job = this.inMemoryQueue.shift() || null;
      }

      if (rawJob) {
        job = JSON.parse(rawJob) as EmailJobPayload;
      }

      if (!job) {
        this.isProcessing = false;
        return false;
      }

      // Process job by type
      logger.info(`Processing async email job [${job.id}] (${job.type}) for ${job.to}`);

      switch (job.type) {
        case "VERIFICATION_OTP":
          await emailService.sendVerificationOtpEmail(
            job.to,
            job.otp || "",
            job.expiryMinutes || 15
          );
          break;

        case "LOGIN_OTP": {
          const subject = "Your Login Verification Code — Student Organization System";
          const text = `Your login verification code is: ${job.otp}. It will expire in ${job.expiryMinutes || 15} minutes.`;
          const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
              <h2 style="color: #1e293b; margin-top: 0;">Login Verification</h2>
              <p style="color: #475569; font-size: 16px;">Use the verification code below to complete your login.</p>
              <div style="margin: 28px 0; text-align: center;">
                <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f0fdf4; color: #166534; border-radius: 6px; border: 1px dashed #86efac;">
                  ${job.otp}
                </span>
              </div>
              <p style="color: #64748b; font-size: 14px;">This code expires in <strong>${job.expiryMinutes || 15} minutes</strong>.</p>
              <p style="color: #ef4444; font-size: 13px;">If you did not request this login code, someone may be attempting to access your account.</p>
            </div>
          `;
          await emailService.sendEmail({ to: job.to, subject, text, html });
          break;
        }

        case "PASSWORD_RESET_OTP":
          await emailService.sendPasswordResetOtpEmail(
            job.to,
            job.otp || "",
            job.expiryMinutes || 15
          );
          break;

        case "CUSTOM_EMAIL":
          if (job.subject && job.html) {
            await emailService.sendEmail({
              to: job.to,
              subject: job.subject,
              html: job.html,
            });
          }
          break;
      }

      logger.info(`Successfully delivered async email job [${job.id}]`);
      this.isProcessing = false;
      return true;
    } catch (error) {
      logger.error("Failed to process email job", {
        jobId: job?.id,
        to: job?.to,
        error: error instanceof Error ? error.message : "Unknown error",
      });

      if (job && job.attempts < job.maxAttempts) {
        job.attempts += 1;
        logger.warn(`Re-enqueuing failed email job [${job.id}] (attempt ${job.attempts}/${job.maxAttempts})`);
        const client = getRedisClient();
        if (client && isRedisConnected()) {
          await client.rpush(this.queueKey, JSON.stringify(job));
        } else {
          this.inMemoryQueue.push(job);
        }
      }

      this.isProcessing = false;
      return false;
    }
  }
}

export const emailQueue = new EmailQueueService();

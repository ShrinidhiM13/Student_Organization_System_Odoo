import { Worker, Job } from 'bullmq';
import { redis } from '../../config/redis';
import { emailQueue, notificationQueue, seatRescueQueue, auditQueue } from '../../config/queue';
import { deliverEmailDirectly } from '../../config/mailer';
import { notificationService, SendNotificationPayload } from './notification.service';
import { prisma } from '../../config/prisma';
import { NotificationType } from '@prisma/client';

export interface EmailJobData {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface AuditJobData {
  actorId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  previousState?: any;
  newState?: any;
  ipAddress?: string;
  reason?: string;
}

export interface SeatRescueJobData {
  eventId: string;
  bookingId?: string;
}

class QueueService {
  private isBullMQSupported: boolean | null = null;
  private inMemoryQueue: Array<{ task: () => Promise<any>; attempts: number; maxAttempts: number }> = [];
  private isProcessingInMemory = false;

  constructor() {
    this.initWorkers();
  }

  /**
   * Initialize BullMQ Workers with robust fallback
   */
  private initWorkers() {
    try {
      const workerConnection = redis.duplicate({ maxRetriesPerRequest: null });

      // 1. Email Worker
      const emailWorker = new Worker(
        'email-queue',
        async (job: Job<EmailJobData>) => {
          await this.processEmail(job.data);
        },
        {
          connection: workerConnection,
          prefix: 'app:bull',
          skipVersionCheck: true,
          concurrency: 5,
        }
      );
      emailWorker.on('error', (err) => {
        if (err.message.includes('NOPERM') || err.message.includes('eval')) {
          this.isBullMQSupported = false;
          emailWorker.close().catch(() => {});
        }
      });
      emailWorker.on('failed', (job, err) => {
        console.error(`[BullMQ Email Worker] Job ${job?.id} failed:`, err.message);
      });

      // 2. Notification Worker
      const notifWorker = new Worker(
        'notification-queue',
        async (job: Job<SendNotificationPayload>) => {
          await this.processNotification(job.data);
        },
        {
          connection: workerConnection,
          prefix: 'app:bull',
          skipVersionCheck: true,
          concurrency: 10,
        }
      );
      notifWorker.on('error', (err) => {
        if (err.message.includes('NOPERM') || err.message.includes('eval')) {
          this.isBullMQSupported = false;
          notifWorker.close().catch(() => {});
        }
      });
      notifWorker.on('failed', (job, err) => {
        console.error(`[BullMQ Notification Worker] Job ${job?.id} failed:`, err.message);
      });

      // 3. Audit Worker
      const auditWorker = new Worker(
        'audit-queue',
        async (job: Job<AuditJobData>) => {
          await this.processAudit(job.data);
        },
        {
          connection: workerConnection,
          prefix: 'app:bull',
          skipVersionCheck: true,
          concurrency: 10,
        }
      );
      auditWorker.on('error', (err) => {
        if (err.message.includes('NOPERM') || err.message.includes('eval')) {
          this.isBullMQSupported = false;
          auditWorker.close().catch(() => {});
        }
      });
      auditWorker.on('failed', (job, err) => {
        console.error(`[BullMQ Audit Worker] Job ${job?.id} failed:`, err.message);
      });
    } catch (err: any) {
      this.isBullMQSupported = false;
      console.warn('[Queue Warning] BullMQ Workers operating in resilient fallback mode:', err.message);
    }
  }

  /**
   * Process email sending task
   */
  private async processEmail(data: EmailJobData) {
    await deliverEmailDirectly({
      to: data.to,
      subject: data.subject,
      html: data.html,
      text: data.text,
    });
  }

  /**
   * Process system notification task
   */
  private async processNotification(data: SendNotificationPayload) {
    await notificationService.createNotification(data);
  }

  /**
   * Process audit log task
   */
  private async processAudit(data: AuditJobData) {
    await prisma.auditLog.create({
      data: {
        actorId: data.actorId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        previousState: data.previousState ? JSON.parse(JSON.stringify(data.previousState)) : undefined,
        newState: data.newState ? JSON.parse(JSON.stringify(data.newState)) : undefined,
        ipAddress: data.ipAddress,
        reason: data.reason,
      },
    });
  }

  /**
   * Asynchronous dispatch to In-Memory resilient worker pool with exponential backoff
   */
  private runAsyncWithRetry(task: () => Promise<any>, maxAttempts = 3, delayMs = 1500) {
    setImmediate(async () => {
      let attempts = 0;
      while (attempts < maxAttempts) {
        try {
          attempts++;
          await task();
          return;
        } catch (err: any) {
          if (attempts >= maxAttempts) {
            console.error(`[Queue Task Failed after ${maxAttempts} attempts]:`, err.message);
            return;
          }
          await new Promise((resolve) => setTimeout(resolve, delayMs * Math.pow(2, attempts - 1)));
        }
      }
    });
  }

  /**
   * Enqueue Email Job Asynchronously
   */
  public async enqueueEmail(data: EmailJobData): Promise<void> {
    try {
      if (this.isBullMQSupported !== false) {
        await emailQueue.add('send-email', data);
        this.isBullMQSupported = true;
        return;
      }
    } catch (err: any) {
      this.isBullMQSupported = false;
    }

    // Resilient asynchronous execution without blocking HTTP request
    this.runAsyncWithRetry(() => this.processEmail(data));
  }

  /**
   * Enqueue In-App System Notification Asynchronously
   */
  public async enqueueNotification(data: SendNotificationPayload): Promise<void> {
    try {
      if (this.isBullMQSupported !== false) {
        await notificationQueue.add('system-notification', data);
        this.isBullMQSupported = true;
        return;
      }
    } catch (err: any) {
      this.isBullMQSupported = false;
    }

    this.runAsyncWithRetry(() => this.processNotification(data));
  }

  /**
   * Enqueue Bulk Notifications to multiple users
   */
  public async enqueueBulkNotifications(
    userIds: string[],
    data: Omit<SendNotificationPayload, 'userId'>
  ): Promise<void> {
    for (const userId of userIds) {
      await this.enqueueNotification({
        userId,
        ...data,
      });
    }
  }

  /**
   * Enqueue Audit Log Asynchronously
   */
  public async enqueueAuditLog(data: AuditJobData): Promise<void> {
    try {
      if (this.isBullMQSupported !== false) {
        await auditQueue.add('audit-log', data);
        this.isBullMQSupported = true;
        return;
      }
    } catch (err: any) {
      this.isBullMQSupported = false;
    }

    this.runAsyncWithRetry(() => this.processAudit(data));
  }
}

export const queueService = new QueueService();

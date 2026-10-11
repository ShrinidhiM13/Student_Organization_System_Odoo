import { Queue, QueueOptions } from 'bullmq';
import { redis } from './redis';

const defaultQueueOptions: QueueOptions = {
  connection: redis,
  prefix: 'app:bull',
  skipVersionCheck: true,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 100,
    removeOnFail: 200,
  },
};

export const emailQueue = new Queue('email-queue', defaultQueueOptions);
export const notificationQueue = new Queue('notification-queue', defaultQueueOptions);
export const seatRescueQueue = new Queue('seat-rescue-queue', defaultQueueOptions);
export const auditQueue = new Queue('audit-queue', defaultQueueOptions);

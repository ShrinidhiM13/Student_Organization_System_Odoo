import { prisma } from '../../config/prisma';
import { NotificationType } from '@prisma/client';
import { socketEvents } from '../websocket/socket';

export interface SendNotificationPayload {
  userId: string;
  title: string;
  message: string;
  type?: NotificationType;
  link?: string;
  metadata?: any;
}

export class NotificationService {
  /**
   * Create a system notification and push realtime socket alert
   */
  public async createNotification(payload: SendNotificationPayload) {
    try {
      const notification = await prisma.systemNotification.create({
        data: {
          userId: payload.userId,
          title: payload.title,
          message: payload.message,
          type: payload.type || NotificationType.INFO,
          link: payload.link || null,
        },
      });

      // Emit realtime socket event to user
      socketEvents.emitUserNotification(payload.userId, {
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        link: notification.link,
        metadata: payload.metadata,
        createdAt: notification.createdAt,
      });

      return notification;
    } catch (err: any) {
      console.error('[Notification Error]: Failed to create system notification:', err.message);
      return null;
    }
  }

  /**
   * Broadcast notification to multiple users
   */
  public async createBatchNotifications(userIds: string[], data: Omit<SendNotificationPayload, 'userId'>) {
    const promises = userIds.map((userId) =>
      this.createNotification({
        userId,
        ...data,
      })
    );
    return Promise.allSettled(promises);
  }

  /**
   * Fetch user notifications with pagination and unread counts
   */
  public async getUserNotifications(userId: string, unreadOnly = false) {
    const [notifications, unreadCount] = await Promise.all([
      prisma.systemNotification.findMany({
        where: {
          userId,
          ...(unreadOnly ? { isRead: false } : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.systemNotification.count({
        where: {
          userId,
          isRead: false,
        },
      }),
    ]);

    return { notifications, unreadCount };
  }

  /**
   * Mark single notification as read
   */
  public async markAsRead(notificationId: string, userId: string) {
    return prisma.systemNotification.updateMany({
      where: {
        id: notificationId,
        userId,
      },
      data: { isRead: true },
    });
  }

  /**
   * Mark all notifications as read for a user
   */
  public async markAllAsRead(userId: string) {
    return prisma.systemNotification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: { isRead: true },
    });
  }
}

export const notificationService = new NotificationService();

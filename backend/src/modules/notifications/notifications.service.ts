import { prisma } from "../../infrastructure/database/prisma.client";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { ForbiddenError } from "../../shared/errors/forbidden-error";

export class NotificationsService {
  public async getUserNotifications(userId: string) {
    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);

    return {
      notifications,
      unreadCount,
    };
  }

  public async markAsRead(id: string, userId: string) {
    const item = await prisma.notification.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundError("Notification not found");
    }

    if (item.userId !== userId) {
      throw new ForbiddenError("You do not have permission to modify this notification");
    }

    return prisma.notification.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  public async markAllAsRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return { success: true };
  }
}

export const notificationsService = new NotificationsService();

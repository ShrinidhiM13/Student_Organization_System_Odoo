import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { announcementsService } from "../../src/modules/announcements/announcements.service";
import { notificationsService } from "../../src/modules/notifications/notifications.service";
import { env } from "../../src/config/env";

describe("Announcements & Notifications Integration Tests", () => {
  const secretaryToken = jwt.sign(
    {
      userId: "sec-1",
      email: "secretary@campus.edu",
      roles: ["SECRETARY"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const memberToken = jwt.sign(
    {
      userId: "user-1",
      email: "member@campus.edu",
      roles: ["MEMBER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const validAnnouncementId = "11111111-1111-1111-1111-111111111111";
  const validNotificationId = "22222222-2222-2222-2222-222222222222";

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Announcements Module (/api/v1/announcements)", () => {
    it("should allow SECRETARY to create announcement (201)", async () => {
      vi.spyOn(announcementsService, "createAnnouncement").mockResolvedValueOnce({
        id: validAnnouncementId,
        title: "Elections for Next Term Leadership",
        content: "Nominations are now open for all executive board positions.",
        targetRole: null,
        isPinned: true,
        authorId: "sec-1",
        publishedAt: new Date(),
        expiresAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        author: { id: "sec-1", name: "Org Secretary", email: "secretary@campus.edu" } as any,
      });

      const res = await request(app)
        .post("/api/v1/announcements")
        .set("Authorization", `Bearer ${secretaryToken}`)
        .send({
          title: "Elections for Next Term Leadership",
          content: "Nominations are now open for all executive board positions.",
          isPinned: true,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe("Elections for Next Term Leadership");
      expect(res.body.data.isPinned).toBe(true);
    });

    it("should list announcements publicly (200)", async () => {
      vi.spyOn(announcementsService, "getAnnouncements").mockResolvedValueOnce([
        {
          id: validAnnouncementId,
          title: "Elections for Next Term Leadership",
          content: "Nominations are open",
          targetRole: null,
          isPinned: true,
          authorId: "sec-1",
          publishedAt: new Date(),
          expiresAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          author: { id: "sec-1", name: "Org Secretary" } as any,
        },
      ]);

      const res = await request(app).get("/api/v1/announcements");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });
  });

  describe("Notifications Module (/api/v1/notifications)", () => {
    it("should return notifications & unread count for authenticated user (200)", async () => {
      vi.spyOn(notificationsService, "getUserNotifications").mockResolvedValueOnce({
        notifications: [
          {
            id: validNotificationId,
            userId: "user-1",
            title: "Ticket Confirmed",
            message: "Your ticket for Annual Hackathon has been issued.",
            type: "EVENT",
            isRead: false,
            readAt: null,
            data: null,
            createdAt: new Date(),
          },
        ],
        unreadCount: 1,
      });

      const res = await request(app)
        .get("/api/v1/notifications")
        .set("Authorization", `Bearer ${memberToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.unreadCount).toBe(1);
      expect(res.body.data.notifications).toHaveLength(1);
    });

    it("should mark single notification as read (200)", async () => {
      vi.spyOn(notificationsService, "markAsRead").mockResolvedValueOnce({
        id: validNotificationId,
        userId: "user-1",
        title: "Ticket Confirmed",
        message: "Your ticket for Annual Hackathon has been issued.",
        type: "EVENT",
        isRead: true,
        readAt: new Date(),
        data: null,
        createdAt: new Date(),
      });

      const res = await request(app)
        .patch(`/api/v1/notifications/${validNotificationId}/read`)
        .set("Authorization", `Bearer ${memberToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isRead).toBe(true);
    });

    it("should mark all notifications as read (200)", async () => {
      vi.spyOn(notificationsService, "markAllAsRead").mockResolvedValueOnce({
        success: true,
      });

      const res = await request(app)
        .patch("/api/v1/notifications/read-all")
        .set("Authorization", `Bearer ${memberToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});

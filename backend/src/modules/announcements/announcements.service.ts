import { prisma } from "../../infrastructure/database/prisma.client";
import {
  CreateAnnouncementInput,
  UpdateAnnouncementInput,
} from "./announcements.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";

export class AnnouncementsService {
  public async createAnnouncement(
    authorId: string,
    data: CreateAnnouncementInput
  ) {
    return prisma.announcement.create({
      data: {
        title: data.title,
        content: data.content,
        targetRole: data.targetRole,
        isPinned: data.isPinned,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        authorId,
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });
  }

  public async getAnnouncements(role?: string) {
    const now = new Date();
    return prisma.announcement.findMany({
      where: {
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        AND: [
          role
            ? {
                OR: [{ targetRole: null }, { targetRole: role }],
              }
            : {},
        ],
      },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
      include: {
        author: { select: { id: true, name: true } },
      },
    });
  }

  public async getAnnouncementById(id: string) {
    const item = await prisma.announcement.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
      },
    });

    if (!item) {
      throw new NotFoundError("Announcement not found");
    }

    return item;
  }

  public async updateAnnouncement(id: string, data: UpdateAnnouncementInput) {
    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Announcement not found");
    }

    return prisma.announcement.update({
      where: { id },
      data: {
        ...data,
        expiresAt:
          data.expiresAt !== undefined
            ? data.expiresAt
              ? new Date(data.expiresAt)
              : null
            : undefined,
      },
      include: {
        author: { select: { id: true, name: true } },
      },
    });
  }

  public async deleteAnnouncement(id: string) {
    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Announcement not found");
    }

    return prisma.announcement.delete({ where: { id } });
  }
}

export const announcementsService = new AnnouncementsService();

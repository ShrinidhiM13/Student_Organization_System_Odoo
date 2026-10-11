import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError } from '../../shared/errors/AppError';
import { AudienceType, BlogStatus, EventAccessType, Role, NotificationType } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { sendEmail } from '../../config/mailer';
import { cacheService } from '../../shared/services/cache.service';
import { queueService } from '../../shared/services/queue.service';

export class ContentService {
  // --- Announcements ---
  async listAnnouncements(userRoles?: string[], eventId?: string) {
    const isMember = userRoles?.includes('MEMBER') || userRoles?.includes('PRESIDENT');
    const isLeader =
      userRoles?.includes('PRESIDENT') ||
      userRoles?.includes('TREASURER') ||
      userRoles?.includes('EVENT_HEAD');

    const cacheKey = `cache:announcements:list:${isLeader ? 'leader' : isMember ? 'member' : 'public'}:${eventId || 'all'}`;

    return cacheService.remember(cacheKey, 180, async () => {
      const allowedAudiences: AudienceType[] = [AudienceType.ALL];
      if (isMember) allowedAudiences.push(AudienceType.MEMBERS_ONLY);
      if (isLeader) allowedAudiences.push(AudienceType.INTERNAL_LEADERSHIP);
      if (eventId) allowedAudiences.push(AudienceType.EVENT_PARTICIPANTS);

      return prisma.announcement.findMany({
        where: {
          ...(isLeader ? {} : { isPublished: true }),
          targetAudience: isLeader ? undefined : { in: allowedAudiences },
          eventId: eventId ? eventId : undefined,
        },
        include: {
          createdBy: { select: { id: true, name: true, primaryRole: true } },
          event: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    });
  }

  async createAnnouncement({
    title,
    content,
    targetAudience,
    eventId,
    scheduledFor,
    isPublished = true,
    sendBulkEmail = false,
    createdById,
  }: {
    title: string;
    content: string;
    targetAudience: AudienceType;
    eventId?: string;
    scheduledFor?: Date | string;
    isPublished?: boolean;
    sendBulkEmail?: boolean;
    createdById: string;
  }) {
    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        targetAudience,
        eventId,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : null,
        createdById,
        isPublished: isPublished !== undefined ? isPublished : true,
      },
      include: { event: true },
    });

    await logAudit({
      actorId: createdById,
      action: 'CREATE_ANNOUNCEMENT',
      entityType: 'ANNOUNCEMENT',
      entityId: announcement.id,
      newState: { title, targetAudience, eventId },
    });

    // If bulk email requested, fetch target emails and dispatch
    if (sendBulkEmail) {
      let recipientEmails: string[] = [];

      if (eventId) {
        const attendees = await prisma.ticket.findMany({
          where: { eventId },
          select: { attendeeEmail: true },
        });
        recipientEmails = Array.from(new Set(attendees.map((a) => a.attendeeEmail)));
      } else if (targetAudience === AudienceType.INTERNAL_LEADERSHIP) {
        const leaders = await prisma.user.findMany({
          where: {
            primaryRole: { in: [Role.PRESIDENT, Role.TREASURER, Role.EVENT_HEAD] },
            isEmailVerified: true,
            deletedAt: null,
          },
          select: { email: true },
        });
        recipientEmails = leaders.map((l) => l.email);
      } else if (targetAudience === AudienceType.MEMBERS_ONLY) {
        const members = await prisma.membershipSubscription.findMany({
          where: { status: 'ACTIVE' },
          include: { user: { select: { email: true } } },
        });
        recipientEmails = members.map((m) => m.user.email);
      } else {
        const users = await prisma.user.findMany({
          where: { isEmailVerified: true, deletedAt: null },
          select: { email: true },
        });
        recipientEmails = users.map((u) => u.email);
      }

      // Send to recipients
      for (const email of recipientEmails.slice(0, 50)) {
        sendEmail({
          to: email,
          subject: `Announcement: ${title}`,
          html: `<div style="font-family: Arial, sans-serif; padding: 20px;"><h2>${title}</h2><div>${content}</div></div>`,
        }).catch(() => {});
      }
    }

    await cacheService.del('cache:announcements:*');
    return announcement;
  }

  async updateAnnouncement(
    id: string,
    data: {
      title?: string;
      content?: string;
      targetAudience?: AudienceType;
      eventId?: string;
      scheduledFor?: Date | string;
      isPublished?: boolean;
      sendBulkEmail?: boolean;
    },
    adminId: string
  ) {
    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Announcement not found');

    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.content && { content: data.content }),
        ...(data.targetAudience && { targetAudience: data.targetAudience }),
        ...(data.eventId !== undefined && { eventId: data.eventId }),
        ...(data.scheduledFor !== undefined && {
          scheduledFor: data.scheduledFor ? new Date(data.scheduledFor) : null,
        }),
        ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
      },
      include: { event: true },
    });

    await logAudit({
      actorId: adminId,
      action: 'UPDATE_ANNOUNCEMENT',
      entityType: 'ANNOUNCEMENT',
      entityId: id,
      newState: data,
    });

    if (data.sendBulkEmail) {
      let recipientEmails: string[] = [];
      const aud = data.targetAudience || updated.targetAudience;
      const evId = data.eventId !== undefined ? data.eventId : updated.eventId;

      if (evId) {
        const attendees = await prisma.ticket.findMany({
          where: { eventId: evId },
          select: { attendeeEmail: true },
        });
        recipientEmails = Array.from(new Set(attendees.map((a) => a.attendeeEmail)));
      } else if (aud === AudienceType.INTERNAL_LEADERSHIP) {
        const leaders = await prisma.user.findMany({
          where: {
            primaryRole: { in: [Role.PRESIDENT, Role.TREASURER, Role.EVENT_HEAD] },
            isEmailVerified: true,
            deletedAt: null,
          },
          select: { email: true },
        });
        recipientEmails = leaders.map((l) => l.email);
      } else if (aud === AudienceType.MEMBERS_ONLY) {
        const members = await prisma.membershipSubscription.findMany({
          where: { status: 'ACTIVE' },
          include: { user: { select: { email: true } } },
        });
        recipientEmails = members.map((m) => m.user.email);
      } else {
        const users = await prisma.user.findMany({
          where: { isEmailVerified: true, deletedAt: null },
          select: { email: true },
        });
        recipientEmails = users.map((u) => u.email);
      }

      for (const email of recipientEmails.slice(0, 50)) {
        sendEmail({
          to: email,
          subject: `Announcement: ${updated.title}`,
          html: `<div style="font-family: Arial, sans-serif; padding: 20px;"><h2>${updated.title}</h2><div>${updated.content}</div></div>`,
        }).catch(() => {});
      }
    }

    await cacheService.del('cache:announcements:*');
    return updated;
  }

  async deleteAnnouncement(id: string, adminId: string) {
    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Announcement not found');

    await prisma.announcement.delete({ where: { id } });

    await logAudit({
      actorId: adminId,
      action: 'DELETE_ANNOUNCEMENT',
      entityType: 'ANNOUNCEMENT',
      entityId: id,
      previousState: { title: existing.title },
    });

    await cacheService.del('cache:announcements:*');
    return { success: true, message: 'Announcement deleted successfully' };
  }


  // --- Blogs ---
  async listBlogs(isMember = false, status: BlogStatus = BlogStatus.PUBLISHED) {
    const where: any = { status };
    if (!isMember) {
      where.accessType = EventAccessType.OPEN_TO_ALL;
    }

    return prisma.blogPost.findMany({
      where,
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        event: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBlogBySlug(slug: string, isMember = false) {
    const blog = await prisma.blogPost.findUnique({
      where: { slug },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        event: { select: { id: true, title: true } },
        versions: {
          include: { editedBy: { select: { id: true, name: true } } },
          orderBy: { versionNumber: 'desc' },
        },
      },
    });

    if (!blog) throw new NotFoundError('Blog post not found');
    if (blog.accessType === EventAccessType.MEMBERS_ONLY && !isMember) {
      throw new BadRequestError('This article is restricted to organization members.');
    }

    return blog;
  }

  async createBlogPost(
    data: {
      title: string;
      content: string;
      coverImageUrl?: string;
      category?: string;
      tags?: string;
      accessType?: EventAccessType;
      eventId?: string;
      status?: BlogStatus;
    },
    authorId: string
  ) {
    const slug = `${data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    const blog = await prisma.$transaction(async (tx) => {
      const post = await tx.blogPost.create({
        data: {
          slug,
          title: data.title,
          content: data.content,
          coverImageUrl: data.coverImageUrl,
          category: data.category || 'General',
          tags: data.tags,
          accessType: data.accessType || EventAccessType.OPEN_TO_ALL,
          eventId: data.eventId,
          status: data.status || BlogStatus.PUBLISHED,
          publishedAt: data.status === BlogStatus.PUBLISHED ? new Date() : null,
          authorId,
        },
      });

      // Save initial version
      await tx.blogVersion.create({
        data: {
          postId: post.id,
          versionNumber: 1,
          title: data.title,
          content: data.content,
          editedById: authorId,
        },
      });

      return post;
    });

    return blog;
  }

  // Edit blog post & create version snapshot
  async updateBlogPost(
    postId: string,
    data: {
      title?: string;
      content?: string;
      coverImageUrl?: string;
      category?: string;
      tags?: string;
      status?: BlogStatus;
    },
    editorId: string
  ) {
    const currentPost = await prisma.blogPost.findUnique({
      where: { id: postId },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
    });

    if (!currentPost) throw new NotFoundError('Blog post not found');

    const nextVersion = (currentPost.versions[0]?.versionNumber || 1) + 1;

    const updated = await prisma.$transaction(async (tx) => {
      // Create version snapshot
      if (data.content || data.title) {
        await tx.blogVersion.create({
          data: {
            postId,
            versionNumber: nextVersion,
            title: data.title || currentPost.title,
            content: data.content || currentPost.content,
            editedById: editorId,
          },
        });
      }

      return tx.blogPost.update({
        where: { id: postId },
        data: {
          ...data,
          publishedAt: data.status === BlogStatus.PUBLISHED && !currentPost.publishedAt ? new Date() : undefined,
        },
      });
    });

    return updated;
  }

  // --- Event Archives ---
  async archiveEvent(eventId: string, summary: string, highlights?: string, galleryUrls?: any) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        _count: { select: { tickets: { where: { isCheckedIn: true } } } },
        bookings: { where: { status: 'CONFIRMED' } },
      },
    });

    if (!event) throw new NotFoundError('Event not found');

    const attendeeCount = event._count.tickets;
    const revenue = event.bookings.reduce((sum, b) => sum + Number(b.totalAmount), 0);

    const archive = await prisma.eventArchive.upsert({
      where: { eventId },
      create: {
        eventId,
        summary,
        attendeeCount,
        revenueGenerated: revenue,
        highlights,
        galleryUrls,
      },
      update: {
        summary,
        highlights,
        galleryUrls,
      },
    });

    await prisma.event.update({
      where: { id: eventId },
      data: { isArchived: true, status: 'COMPLETED' },
    });

    return archive;
  }

  async listArchives() {
    return prisma.eventArchive.findMany({
      include: {
        event: { select: { id: true, title: true, location: true, startDate: true, imageUrl: true } },
      },
      orderBy: { archivedAt: 'desc' },
    });
  }
}

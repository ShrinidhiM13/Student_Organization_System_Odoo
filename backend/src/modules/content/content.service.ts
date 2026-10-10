import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError } from '../../shared/errors/AppError';
import { AudienceType, BlogStatus, EventAccessType } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { sendEmail } from '../../config/mailer';

export class ContentService {
  // --- Announcements ---
  async listAnnouncements(userRoles?: string[], eventId?: string) {
    const isMember = userRoles?.includes('MEMBER') || userRoles?.includes('PRESIDENT');
    const isLeader =
      userRoles?.includes('PRESIDENT') ||
      userRoles?.includes('TREASURER') ||
      userRoles?.includes('EVENT_HEAD');

    const allowedAudiences: AudienceType[] = [AudienceType.ALL];
    if (isMember) allowedAudiences.push(AudienceType.MEMBERS_ONLY);
    if (isLeader) allowedAudiences.push(AudienceType.INTERNAL_LEADERSHIP);
    if (eventId) allowedAudiences.push(AudienceType.EVENT_PARTICIPANTS);

    return prisma.announcement.findMany({
      where: {
        isPublished: true,
        targetAudience: { in: allowedAudiences },
        eventId: eventId ? eventId : undefined,
      },
      include: {
        createdBy: { select: { id: true, name: true, primaryRole: true } },
        event: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createAnnouncement({
    title,
    content,
    targetAudience,
    eventId,
    sendBulkEmail = false,
    createdById,
  }: {
    title: string;
    content: string;
    targetAudience: AudienceType;
    eventId?: string;
    sendBulkEmail?: boolean;
    createdById: string;
  }) {
    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        targetAudience,
        eventId,
        createdById,
        isPublished: true,
      },
      include: { event: true },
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

    return announcement;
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

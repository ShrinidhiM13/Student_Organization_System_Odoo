import { Request, Response, NextFunction } from 'express';
import { ContentService } from './content.service';
import { sendSuccess } from '../../shared/utils/response';
import { prisma } from '../../config/prisma';
import { ForbiddenError, NotFoundError } from '../../shared/errors/AppError';
import { Role } from '@prisma/client';

const service = new ContentService();

export class ContentController {
  // Announcements
  async listAnnouncements(req: Request, res: Response, next: NextFunction) {
    try {
      const userRoles = req.user ? req.user.roles.map((r) => r.toString()) : undefined;
      const eventId = req.query.eventId as string | undefined;
      const list = await service.listAnnouncements(userRoles, eventId);
      return sendSuccess({ res, data: list, message: 'Announcements retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createAnnouncement(req: Request, res: Response, next: NextFunction) {
    try {
      const isPresident = req.user!.roles.includes(Role.PRESIDENT);
      const isEventHead = req.user!.roles.includes(Role.EVENT_HEAD);

      if (!isPresident && isEventHead) {
        if (!req.body.eventId) {
          throw new ForbiddenError('Event Heads can only publish announcements for assigned events');
        }
        const isAssigned = await prisma.eventHeadAssignment.findUnique({
          where: {
            eventId_userId: {
              eventId: req.body.eventId,
              userId: req.user!.id,
            },
          },
        });
        if (!isAssigned) {
          throw new ForbiddenError('You are not assigned as Event Head for this event');
        }
      }

      const announcement = await service.createAnnouncement({
        ...req.body,
        createdById: req.user!.id,
      });
      return sendSuccess({ res, statusCode: 201, data: announcement, message: 'Announcement created' });
    } catch (err) {
      return next(err);
    }
  }

  async updateAnnouncement(req: Request, res: Response, next: NextFunction) {
    try {
      const isPresident = req.user!.roles.includes(Role.PRESIDENT);
      const isEventHead = req.user!.roles.includes(Role.EVENT_HEAD);

      if (!isPresident && isEventHead) {
        const existing = await prisma.announcement.findUnique({
          where: { id: req.params.id as string },
        });
        if (!existing || !existing.eventId) {
          throw new ForbiddenError('You do not have permission to modify this announcement');
        }
        const isAssigned = await prisma.eventHeadAssignment.findUnique({
          where: {
            eventId_userId: {
              eventId: existing.eventId,
              userId: req.user!.id,
            },
          },
        });
        if (!isAssigned) {
          throw new ForbiddenError('You are not assigned as Event Head for this event');
        }
      }

      const announcement = await service.updateAnnouncement(
        req.params.id as string,
        req.body,
        req.user!.id
      );
      return sendSuccess({ res, data: announcement, message: 'Announcement updated successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async deleteAnnouncement(req: Request, res: Response, next: NextFunction) {
    try {
      const isPresident = req.user!.roles.includes(Role.PRESIDENT);
      const isEventHead = req.user!.roles.includes(Role.EVENT_HEAD);

      if (!isPresident && isEventHead) {
        const existing = await prisma.announcement.findUnique({
          where: { id: req.params.id as string },
        });
        if (!existing || !existing.eventId) {
          throw new ForbiddenError('You do not have permission to delete this announcement');
        }
        const isAssigned = await prisma.eventHeadAssignment.findUnique({
          where: {
            eventId_userId: {
              eventId: existing.eventId,
              userId: req.user!.id,
            },
          },
        });
        if (!isAssigned) {
          throw new ForbiddenError('You are not assigned as Event Head for this event');
        }
      }

      const result = await service.deleteAnnouncement(req.params.id as string, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Announcement deleted successfully' });
    } catch (err) {
      return next(err);
    }
  }

  // Blogs
  async listBlogs(req: Request, res: Response, next: NextFunction) {
    try {
      const isMember = req.user?.hasActiveMembership || false;
      const blogs = await service.listBlogs(isMember);
      return sendSuccess({ res, data: blogs, message: 'Blog posts retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getBlog(req: Request, res: Response, next: NextFunction) {
    try {
      const isMember = req.user?.hasActiveMembership || false;
      const blog = await service.getBlogBySlug(req.params.slug as string, isMember);
      return sendSuccess({ res, data: blog, message: 'Blog post retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createBlog(req: Request, res: Response, next: NextFunction) {
    try {
      const blog = await service.createBlogPost(req.body, req.user!.id);
      return sendSuccess({ res, statusCode: 201, data: blog, message: 'Blog created successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async updateBlog(req: Request, res: Response, next: NextFunction) {
    try {
      const blog = await service.updateBlogPost(req.params.id as string, req.body, req.user!.id);
      return sendSuccess({ res, data: blog, message: 'Blog updated and new version snapshot created' });
    } catch (err) {
      return next(err);
    }
  }

  // Archives
  async listArchives(req: Request, res: Response, next: NextFunction) {
    try {
      const archives = await service.listArchives();
      return sendSuccess({ res, data: archives, message: 'Event archives retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async archiveEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const archive = await service.archiveEvent(
        req.params.eventId as string,
        req.body.summary,
        req.body.highlights,
        req.body.galleryUrls
      );
      return sendSuccess({ res, data: archive, message: 'Event archived successfully' });
    } catch (err) {
      return next(err);
    }
  }
}

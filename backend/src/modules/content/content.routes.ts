import { Router } from 'express';
import { ContentController } from './content.controller';
import { requireAuth, optionalAuth } from '../../shared/middlewares/auth';
import { requirePresident, requireRole } from '../../shared/middlewares/rbac';
import { Role } from '@prisma/client';

const router = Router();
const controller = new ContentController();

// Public routes
router.get('/announcements', optionalAuth, controller.listAnnouncements);
router.get('/blogs', optionalAuth, controller.listBlogs);
router.get('/blogs/:slug', optionalAuth, controller.getBlog);
router.get('/archives', optionalAuth, controller.listArchives);

// Protected routes
router.use(requireAuth);

router.post('/announcements', requireRole(Role.PRESIDENT, Role.EVENT_HEAD), controller.createAnnouncement);
router.put('/announcements/:id', requireRole(Role.PRESIDENT, Role.EVENT_HEAD), controller.updateAnnouncement);
router.delete('/announcements/:id', requireRole(Role.PRESIDENT, Role.EVENT_HEAD), controller.deleteAnnouncement);
router.post('/blogs', requirePresident, controller.createBlog);
router.patch('/blogs/:id', requirePresident, controller.updateBlog);
router.post('/events/:eventId/archive', requirePresident, controller.archiveEvent);

export default router;


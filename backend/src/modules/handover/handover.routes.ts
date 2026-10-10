import { Router } from 'express';
import { HandoverController } from './handover.controller';
import { requireAuth } from '../../shared/middlewares/auth';
import { requirePresident } from '../../shared/middlewares/rbac';

const router = Router();
const controller = new HandoverController();

router.use(requireAuth);

router.get('/', controller.listHandovers);
router.get('/search', controller.searchMemory);
router.get('/:id', controller.getHandover);
router.post('/', requirePresident, controller.createHandover);
router.patch('/checklist/:itemId', controller.toggleChecklist);
router.post('/:id/acknowledge', controller.acknowledge);

export default router;

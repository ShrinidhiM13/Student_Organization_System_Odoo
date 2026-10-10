import { Router } from 'express';
import { FinanceController } from './finance.controller';
import { requireAuth } from '../../shared/middlewares/auth';
import { requirePresident, requireTreasurer, requireRole } from '../../shared/middlewares/rbac';
import { Role } from '@prisma/client';

const router = Router();
const controller = new FinanceController();

router.use(requireAuth);

// Receipt-to-books OCR helper (available to all users submitting claims)
router.post('/parse-receipt', controller.parseOcr);
router.post('/upload-receipt', controller.parseOcr);

// Expense claims
router.post('/claims', controller.submitClaim);
router.post('/expense-claims', controller.submitClaim);
router.get('/claims', controller.listClaims);
router.get('/expense-claims', controller.listClaims);

// Review & Reimbursement (Treasurer or President)
router.post('/claims/:id/review', requireRole(Role.TREASURER, Role.PRESIDENT), controller.reviewClaim);
router.post('/expense-claims/:id/review', requireRole(Role.TREASURER, Role.PRESIDENT), controller.reviewClaim);
router.post('/claims/:id/reimburse', requireTreasurer, controller.markReimbursed);
router.post('/expense-claims/:id/reimburse', requireTreasurer, controller.markReimbursed);

// Financial Reports & Budgets (Treasurer & President)
router.get('/overview', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getOverview);
router.get('/budgets', requireRole(Role.TREASURER, Role.PRESIDENT), controller.listBudgets);
router.get('/budget', requireRole(Role.TREASURER, Role.PRESIDENT), controller.listBudgets);
router.post('/budgets', requireTreasurer, controller.createBudget);
router.post('/budget', requireTreasurer, controller.createBudget);

// Sponsor tracking & Manual Income (President / Treasurer)
router.post('/sponsors', requireRole(Role.TREASURER, Role.PRESIDENT), controller.createSponsor);
router.post('/manual-income', requireRole(Role.TREASURER, Role.PRESIDENT), controller.recordManualIncome);

export default router;

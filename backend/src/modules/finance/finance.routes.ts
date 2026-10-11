import { Router } from 'express';
import { FinanceController } from './finance.controller';
import { requireAuth } from '../../shared/middlewares/auth';
import { requireTreasurerStrict, requireRole } from '../../shared/middlewares/rbac';
import { Role } from '@prisma/client';

const router = Router();
const controller = new FinanceController();

router.use(requireAuth);

// Receipt-to-books OCR helper (available to all users submitting claims)
router.post('/parse-receipt', controller.parseOcr);
router.post('/upload-receipt', controller.parseOcr);

// Expense claims (submit claim available to authenticated claimants; list claims viewable by submitters / executives)
router.post('/claims', controller.submitClaim);
router.post('/expense-claims', controller.submitClaim);
router.get('/claims', controller.listClaims);
router.get('/expense-claims', controller.listClaims);

// Review & Reimbursement (Strictly Treasurer only - President prohibited from approving/reimbursing)
router.post('/claims/:id/review', requireTreasurerStrict, controller.reviewClaim);
router.post('/expense-claims/:id/review', requireTreasurerStrict, controller.reviewClaim);
router.post('/claims/:id/reimburse', requireTreasurerStrict, controller.markReimbursed);
router.post('/expense-claims/:id/reimburse', requireTreasurerStrict, controller.markReimbursed);

// Financial Reports & Budgets
// Read-only overview and budgets viewable by Treasurer & President for governance
router.get('/overview', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getOverview);
router.get('/budgets', requireRole(Role.TREASURER, Role.PRESIDENT), controller.listBudgets);
router.get('/budget', requireRole(Role.TREASURER, Role.PRESIDENT), controller.listBudgets);

// Budget creation & modification: Available to Treasurer & President
router.post('/budgets', requireRole(Role.TREASURER, Role.PRESIDENT), controller.createBudget);
router.post('/budget', requireRole(Role.TREASURER, Role.PRESIDENT), controller.createBudget);
router.put('/budgets/:id', requireRole(Role.TREASURER, Role.PRESIDENT), controller.updateBudget);
router.delete('/budgets/:id', requireRole(Role.TREASURER, Role.PRESIDENT), controller.deleteBudget);

// Sponsor tracking & Receipts CRUD:
// Sponsors: Partnership coordination between Treasurer & President
router.post('/sponsors', requireRole(Role.TREASURER, Role.PRESIDENT), controller.createSponsor);
router.get('/sponsors', requireRole(Role.TREASURER, Role.PRESIDENT), controller.listSponsors);
router.put('/sponsors/:id', requireRole(Role.TREASURER, Role.PRESIDENT), controller.updateSponsor);
router.delete('/sponsors/:id', requireRole(Role.TREASURER, Role.PRESIDENT), controller.deleteSponsor);

// Manual Income: Enter manual incomes like donations/internal selling etc (Treasurer & President)
router.post('/manual-income', requireRole(Role.TREASURER, Role.PRESIDENT), controller.recordManualIncome);

// Comprehensive Financial Analytics & Reconciliation (Treasurer & President)
router.get('/dues', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getMembershipDues);
router.get('/event-revenue', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getEventRevenue);
router.get('/event-revenue/:eventId', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getEventRevenue);
router.get('/fundraising-financials', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getFundraisingFinancials);
router.get('/merchandise-revenue', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getMerchandiseRevenue);
router.get('/transactions', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getTransactions);
router.get('/audit-logs', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getFinancialAuditLogs);
router.get('/reports', requireRole(Role.TREASURER, Role.PRESIDENT), controller.getFinancialReports);

export default router;


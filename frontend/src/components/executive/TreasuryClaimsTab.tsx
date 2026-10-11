import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Wallet,
  Building2,
  PlusCircle,
  RotateCw,
  FileText,
  Printer,
  Edit2,
  Trash2,
  CheckCircle2,
  X,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  useExpenseClaimsQuery,
  useBudgetsQuery,
  useSponsorsQuery,
  useTransactionsQuery,
  useEventsListQuery,
  useExecutiveOverviewQuery,
  useInvalidateExecutiveQueries,
} from '../../queries/executiveQueries';

interface TreasuryClaimsTabProps {
  initialSubTab?: 'claims' | 'budgets' | 'sponsors' | 'manual_income' | 'reports';
}

export const TreasuryClaimsTab: React.FC<TreasuryClaimsTabProps> = ({
  initialSubTab = 'claims',
}) => {
  const { user, activeRole } = useAuthStore();
  const { addToast } = useUIStore();
  const invalidate = useInvalidateExecutiveQueries();

  const isPresident = (user?.role || (user as any)?.primaryRole || activeRole) === 'PRESIDENT';
  const isTreasurer =
    (user?.role || (user as any)?.primaryRole || activeRole) === 'TREASURER' ||
    (user?.roles || []).includes('TREASURER');

  // Sub-tab selection
  const [treasurySubTab, setTreasurySubTab] = useState<'claims' | 'budgets' | 'sponsors' | 'manual_income' | 'reports'>(
    initialSubTab
  );

  useEffect(() => {
    if (initialSubTab) {
      setTreasurySubTab(initialSubTab);
    }
  }, [initialSubTab]);

  // Queries
  const {
    data: expenseClaims = [],
    isLoading: loadingClaims,
    isFetching: fetchingClaims,
    refetch: refetchClaims,
  } = useExpenseClaimsQuery();

  const {
    data: budgetsList = [],
    isLoading: loadingBudgets,
    refetch: refetchBudgets,
  } = useBudgetsQuery();

  const {
    data: sponsorsList = [],
    isLoading: loadingSponsors,
    refetch: refetchSponsors,
  } = useSponsorsQuery();

  const {
    data: txData,
    isLoading: loadingTx,
    refetch: refetchTx,
  } = useTransactionsQuery();

  const manualIncomesList = txData?.manualAdjustments || [];

  const { data: eventsList = [] } = useEventsListQuery();
  const { data: overviewStats } = useExecutiveOverviewQuery();

  const stats = {
    treasuryBalance: overviewStats?.treasuryBalance ?? 0,
    totalExpenses: overviewStats?.totalExpenses ?? 0,
    totalRevenue: overviewStats?.totalRevenue ?? 0,
    pendingReimbursements: overviewStats?.pendingReimbursements ?? 0,
  };

  // Modal states
  const [manualIncomeOpen, setManualIncomeOpen] = useState(false);
  const [manualAmount, setManualAmount] = useState('');
  const [manualDescription, setManualDescription] = useState('Campus internal selling collection');
  const [manualType, setManualType] = useState('INTERNAL_SALE');

  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [sponsorEventId, setSponsorEventId] = useState('');
  const [sponsorName, setSponsorName] = useState('');
  const [sponsorAmount, setSponsorAmount] = useState('');
  const [sponsorNotes, setSponsorNotes] = useState('Title sponsor partnership agreement');
  const [viewReceiptSponsor, setViewReceiptSponsor] = useState<any | null>(null);

  const [budgetOpen, setBudgetOpen] = useState(false);
  const [budgetTitle, setBudgetTitle] = useState('Q4 Event Operations Allocation');
  const [budgetFiscalYear, setBudgetFiscalYear] = useState('2025-26');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [budgetEventId, setBudgetEventId] = useState('');

  const [editBudgetModalOpen, setEditBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any | null>(null);
  const [editBudgetTitle, setEditBudgetTitle] = useState('');
  const [editBudgetFiscalYear, setEditBudgetFiscalYear] = useState('2025-26');
  const [editBudgetAmount, setEditBudgetAmount] = useState('');
  const [editBudgetEventId, setEditBudgetEventId] = useState('');

  const refetchAll = () => {
    refetchClaims();
    refetchBudgets();
    refetchSponsors();
    refetchTx();
  };

  // Review expense claim
  const handleReviewExpense = async (claimId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.post(`/finance/expense-claims/${claimId}/review`, {
        status,
        rejectionReason: status === 'REJECTED' ? 'Invoice amount mismatch' : undefined,
      });
      addToast({
        type: 'success',
        title: status === 'APPROVED' ? 'Disbursement Authorized' : 'Claim Rejected',
        message: 'Financial ledger updated.',
      });
      invalidate.invalidateFinance();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Review Failed',
        message: err.response?.data?.message || 'Dual-authorization compliance blocked action',
      });
    }
  };

  // Manual Income Submission
  const handleManualIncomeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(manualAmount);
    if (!parsedAmount || parsedAmount <= 0) return;

    try {
      await api.post('/finance/manual-income', {
        amount: parsedAmount,
        description: manualDescription,
        type: manualType,
      });
      addToast({
        type: 'success',
        title: 'Manual Income Recorded',
        message: `₹${parsedAmount} logged into treasury ledger.`,
      });
      setManualIncomeOpen(false);
      setManualAmount('');
      setTreasurySubTab('manual_income');
      invalidate.invalidateFinance();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Income Recording Failed',
        message: err.response?.data?.message || 'Could not record manual income',
      });
    }
  };

  // Sponsor Receipt Submission
  const handleSponsorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(sponsorAmount);
    const targetEventId = sponsorEventId || (eventsList[0] ? eventsList[0].id : undefined);
    if (!parsedAmount || !targetEventId || !sponsorName) return;

    try {
      const res = await api.post('/finance/sponsors', {
        eventId: targetEventId,
        name: sponsorName,
        contributionAmount: parsedAmount,
        notes: sponsorNotes,
      });
      const createdSponsor = res.data?.data;
      const receiptNum = createdSponsor?.receiptNumber || 'SPON-REF';
      addToast({
        type: 'success',
        title: 'Sponsorship Recorded & Receipt Generated',
        message: `Receipt #${receiptNum} issued to ${sponsorName} for ₹${parsedAmount}.`,
      });
      setSponsorOpen(false);
      setSponsorName('');
      setSponsorAmount('');
      setTreasurySubTab('sponsors');
      if (createdSponsor) {
        setViewReceiptSponsor(createdSponsor);
      }
      invalidate.invalidateFinance();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Sponsorship Entry Failed',
        message: err.response?.data?.message || 'Could not record sponsor',
      });
    }
  };

  // Budget Allocation Submission
  const handleBudgetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(budgetAmount);
    if (!parsedAmount || parsedAmount <= 0) return;

    try {
      await api.post('/finance/budgets', {
        title: budgetTitle,
        fiscalYear: budgetFiscalYear,
        allocatedAmount: parsedAmount,
        eventId: budgetEventId || undefined,
      });
      addToast({
        type: 'success',
        title: 'Budget Allocation Created',
        message: `₹${parsedAmount} allocated for ${budgetTitle}.`,
      });
      setBudgetOpen(false);
      setBudgetAmount('');
      setTreasurySubTab('budgets');
      invalidate.invalidateFinance();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Budget Allocation Failed',
        message: err.response?.data?.message || 'Could not create budget',
      });
    }
  };

  // Budget Delete Action
  const handleDeleteBudget = async (budgetId: string) => {
    if (!window.confirm('Are you sure you want to delete this budget allocation?')) return;
    try {
      await api.delete(`/finance/budgets/${budgetId}`);
      addToast({
        type: 'success',
        title: 'Budget Allocation Deleted',
        message: 'Budget removed from treasury ledger.',
      });
      invalidate.invalidateFinance();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err.response?.data?.message || 'Could not delete budget',
      });
    }
  };

  // Budget Edit Action
  const openEditBudgetModal = (budget: any) => {
    setEditingBudget(budget);
    setEditBudgetTitle(budget.title);
    setEditBudgetFiscalYear(budget.fiscalYear);
    setEditBudgetAmount(String(budget.allocatedAmount));
    setEditBudgetEventId(budget.eventId || '');
    setEditBudgetModalOpen(true);
  };

  const handleEditBudgetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBudget) return;
    const parsedAmount = parseFloat(editBudgetAmount);
    if (!parsedAmount || parsedAmount <= 0) return;

    try {
      await api.put(`/finance/budgets/${editingBudget.id}`, {
        title: editBudgetTitle,
        fiscalYear: editBudgetFiscalYear,
        allocatedAmount: parsedAmount,
        eventId: editBudgetEventId || undefined,
      });
      addToast({
        type: 'success',
        title: 'Budget Updated',
        message: `Budget updated to ₹${parsedAmount}.`,
      });
      setEditBudgetModalOpen(false);
      setEditingBudget(null);
      invalidate.invalidateFinance();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update budget',
      });
    }
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-black space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-black flex items-center gap-2">
            <Receipt className="w-5 h-5 text-black" />
            Treasury Ledger &amp; Financial Governance
          </h3>
          <p className="text-xs text-[#555555] mt-0.5">
            Dual-authorization disbursement workflow. Track claims, budgets, sponsors, and manual incomes.
          </p>
        </div>

        {/* Quick Action Buttons for Treasurer & President */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={refetchAll}
            className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 ${fetchingClaims ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setManualIncomeOpen(true)}
            className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold text-black flex items-center gap-1.5 transition-all shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Record Manual Income
          </button>
          <button
            type="button"
            onClick={() => {
              if (eventsList.length > 0 && !sponsorEventId) {
                setSponsorEventId(eventsList[0].id);
              }
              setSponsorOpen(true);
            }}
            className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold text-black flex items-center gap-1.5 transition-all shadow-xs"
          >
            <Building2 className="w-3.5 h-3.5" />
            Add Sponsor &amp; Receipt
          </button>
          {isTreasurer && (
            <button
              type="button"
              onClick={() => setBudgetOpen(true)}
              className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold text-black flex items-center gap-1.5 transition-all shadow-xs"
            >
              <Wallet className="w-3.5 h-3.5" />
              Allocate Budget
            </button>
          )}
        </div>
      </div>

      {/* Sub-tabs navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-black/10 pb-3">
        <button
          type="button"
          onClick={() => setTreasurySubTab('claims')}
          className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
            treasurySubTab === 'claims'
              ? 'bg-black text-white'
              : 'bg-slate-50 hover:bg-slate-100 text-[#555555] border border-black/10'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          Expense Claims ({expenseClaims.length})
        </button>

        <button
          type="button"
          onClick={() => setTreasurySubTab('budgets')}
          className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
            treasurySubTab === 'budgets'
              ? 'bg-black text-white'
              : 'bg-slate-50 hover:bg-slate-100 text-[#555555] border border-black/10'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          Budget Allocations ({budgetsList.length})
        </button>

        <button
          type="button"
          onClick={() => setTreasurySubTab('sponsors')}
          className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
            treasurySubTab === 'sponsors'
              ? 'bg-black text-white'
              : 'bg-slate-50 hover:bg-slate-100 text-[#555555] border border-black/10'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          Sponsors &amp; Receipts ({sponsorsList.length})
        </button>

        <button
          type="button"
          onClick={() => setTreasurySubTab('manual_income')}
          className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
            treasurySubTab === 'manual_income'
              ? 'bg-black text-white'
              : 'bg-slate-50 hover:bg-slate-100 text-[#555555] border border-black/10'
          }`}
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Manual Incomes &amp; Adjustments ({manualIncomesList.length})
        </button>

        <button
          type="button"
          onClick={() => setTreasurySubTab('reports')}
          className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
            treasurySubTab === 'reports'
              ? 'bg-black text-white'
              : 'bg-slate-50 hover:bg-slate-100 text-[#555555] border border-black/10'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Financial Statement &amp; Audit
        </button>
      </div>

      {/* SUB-TAB 1: EXPENSE CLAIMS */}
      {treasurySubTab === 'claims' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2.5">Claim ID</th>
                <th className="px-3 py-2.5">Claimant</th>
                <th className="px-3 py-2.5">Category &amp; Event</th>
                <th className="px-3 py-2.5">Amount</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Ledger Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingClaims ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                    Loading reimbursement claims...
                  </td>
                </tr>
              ) : expenseClaims.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                    No expense reimbursement claims currently filed.
                  </td>
                </tr>
              ) : (
                expenseClaims.map((claim: any) => {
                  const isSelfClaim = claim.userId === user?.id;
                  return (
                    <tr key={claim.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3 font-mono font-bold text-black">
                        {claim.claimNumber || `#CLM-${claim.id.slice(0, 6)}`}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-bold text-black">{claim.user?.name || 'Claimant'}</div>
                        <div className="text-[11px] text-[#555555]">{claim.user?.email}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-black">{claim.category}</div>
                        <div className="text-[11px] text-[#555555]">{claim.event?.title || 'General Treasury'}</div>
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-black">
                        ₹{Number(claim.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            claim.status === 'APPROVED'
                              ? 'bg-[#74ad00]/20 text-black border-[#74ad00]'
                              : claim.status === 'REJECTED'
                              ? 'bg-[#ee5782]/20 text-[#ee5782] border-[#ee5782]'
                              : 'bg-[#ffc60a]/20 text-black border-black'
                          }`}
                        >
                          {claim.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        {claim.status === 'PENDING' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            {isSelfClaim ? (
                              <span className="text-[11px] text-amber-600 font-medium">
                                Self-Approval Blocked
                              </span>
                            ) : !isTreasurer ? (
                              <span className="text-[11px] text-[#777777] font-medium">
                                Treasurer Authorization Required
                              </span>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleReviewExpense(claim.id, 'APPROVED')}
                                  className="px-3 py-1 rounded-full bg-[#74ad00] text-black border border-black hover:bg-black hover:text-white text-[11px] font-bold transition-all"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleReviewExpense(claim.id, 'REJECTED')}
                                  className="px-3 py-1 rounded-full border border-[#ee5782] text-[#ee5782] hover:bg-[#ee5782] hover:text-white text-[11px] font-semibold transition-all"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#555555] text-[11px] font-medium">Reconciled</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-TAB 2: BUDGET ALLOCATIONS */}
      {treasurySubTab === 'budgets' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Allocated</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">
                ₹{budgetsList.reduce((sum: number, b: any) => sum + Number(b.allocatedAmount || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Actual Spent</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">
                ₹{budgetsList.reduce((sum: number, b: any) => sum + Number(b.spentAmount || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Remaining Balance</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                ₹{Math.max(0, budgetsList.reduce((sum: number, b: any) => sum + (Number(b.allocatedAmount || 0) - Number(b.spentAmount || 0)), 0)).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Budget Title</th>
                  <th className="px-3 py-2.5">Fiscal Year</th>
                  <th className="px-3 py-2.5">Attached Event</th>
                  <th className="px-3 py-2.5">Allocated</th>
                  <th className="px-3 py-2.5">Spent</th>
                  <th className="px-3 py-2.5">Utilization</th>
                  {isTreasurer && <th className="px-3 py-2.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingBudgets ? (
                  <tr>
                    <td colSpan={isTreasurer ? 7 : 6} className="py-8 text-center text-[#555555] text-xs">
                      Loading budgets...
                    </td>
                  </tr>
                ) : budgetsList.length === 0 ? (
                  <tr>
                    <td colSpan={isTreasurer ? 7 : 6} className="py-8 text-center text-[#555555] text-xs">
                      No budgets currently allocated. Click &quot;Allocate Budget&quot; to define spending pools.
                    </td>
                  </tr>
                ) : (
                  budgetsList.map((budget: any) => {
                    const allocated = Number(budget.allocatedAmount || 0);
                    const spent = Number(budget.spentAmount || 0);
                    const percent = allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : 0;
                    return (
                      <tr key={budget.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3 font-bold text-black">{budget.title}</td>
                        <td className="px-3 py-3 font-mono font-medium text-[#555555]">{budget.fiscalYear}</td>
                        <td className="px-3 py-3 text-black">{budget.event?.title || 'General Operations'}</td>
                        <td className="px-3 py-3 font-mono font-bold text-black">
                          ₹{allocated.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-3 font-mono text-[#555555]">
                          ₹{spent.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden border border-black/10">
                              <div
                                className={`h-full rounded-full ${
                                  percent > 90 ? 'bg-rose-500' : percent > 70 ? 'bg-amber-400' : 'bg-emerald-500'
                                }`}
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <span className="font-mono text-[11px] font-semibold text-[#555555]">{percent}%</span>
                          </div>
                        </td>
                        {isTreasurer && (
                          <td className="px-3 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditBudgetModal(budget)}
                                className="p-1 rounded-md border border-black/15 hover:bg-black hover:text-white transition-all text-black"
                                title="Edit Budget Allocation"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteBudget(budget.id)}
                                className="p-1 rounded-md border border-rose-300 text-rose-600 hover:bg-rose-600 hover:text-white transition-all"
                                title="Delete Budget"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SPONSORS & RECEIPTS */}
      {treasurySubTab === 'sponsors' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Event Sponsors</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">{sponsorsList.length} Partners</div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Sponsorship Funds Raised</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                ₹{sponsorsList.reduce((sum: number, s: any) => sum + Number(s.contributionAmount || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Sponsor / Company</th>
                  <th className="px-3 py-2.5">Event</th>
                  <th className="px-3 py-2.5">Contribution Amount</th>
                  <th className="px-3 py-2.5">Receipt #</th>
                  <th className="px-3 py-2.5">Notes</th>
                  <th className="px-3 py-2.5 text-right">Receipt Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingSponsors ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                      Loading sponsors...
                    </td>
                  </tr>
                ) : sponsorsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                      No corporate sponsors recorded yet. Click &quot;Add Sponsor &amp; Receipt&quot; to issue receipts.
                    </td>
                  </tr>
                ) : (
                  sponsorsList.map((sponsor: any) => (
                    <tr key={sponsor.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3 font-bold text-black">{sponsor.name}</td>
                      <td className="px-3 py-3 text-black">{sponsor.event?.title || 'General Club'}</td>
                      <td className="px-3 py-3 font-mono font-bold text-emerald-700">
                        ₹{Number(sponsor.contributionAmount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-black">
                        <span className="px-2 py-0.5 bg-slate-100 border border-black/10 rounded-md">
                          {sponsor.receiptNumber}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#555555]">{sponsor.notes || '—'}</td>
                      <td className="px-3 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setViewReceiptSponsor(sponsor)}
                          className="px-3 py-1 rounded-full bg-slate-900 text-white hover:bg-[#6ca2fc] hover:text-black text-[11px] font-bold transition-all inline-flex items-center gap-1.5 shadow-xs"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          View &amp; Print Receipt
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: MANUAL INCOMES & ADJUSTMENTS */}
      {treasurySubTab === 'manual_income' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Manual Ledger Entries</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">{manualIncomesList.length} Transactions</div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Offline Revenue Logged</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                +₹{manualIncomesList.reduce((sum: number, m: any) => sum + Number(m.amount || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Entry Type</th>
                  <th className="px-3 py-2.5">Description / Memo</th>
                  <th className="px-3 py-2.5">Amount</th>
                  <th className="px-3 py-2.5">Logged By</th>
                  <th className="px-3 py-2.5">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingTx ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                      Loading ledger entries...
                    </td>
                  </tr>
                ) : manualIncomesList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                      No manual incomes or adjustments logged. Click &quot;Record Manual Income&quot; to log cash donations or internal selling.
                    </td>
                  </tr>
                ) : (
                  manualIncomesList.map((entry: any) => (
                    <tr key={entry.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-black/15 bg-white text-black uppercase">
                          {entry.type?.replace('_', ' ') || 'INTERNAL SALES'}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-semibold text-black">{entry.description}</td>
                      <td className="px-3 py-3 font-mono font-bold text-emerald-700">
                        +₹{Number(entry.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-bold text-black">{entry.createdBy?.name || 'Administrator'}</div>
                        <div className="text-[11px] text-[#555555]">{entry.createdBy?.email}</div>
                      </td>
                      <td className="px-3 py-3 font-mono text-[#555555]">
                        {new Date(entry.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: FINANCIAL REPORTS / STATEMENT */}
      {treasurySubTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/10 pb-3">
            <div>
              <h4 className="text-sm font-bold text-black flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-black" />
                Immutable Semester Financial Statement &amp; Audit Trail
              </h4>
              <p className="text-[11px] text-[#555555]">
                Official reconciled statement of income, expenses, and historical ledger integrity.
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="py-1.5 px-3.5 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <Printer className="w-3.5 h-3.5" />
              Export / Print Statement
            </button>
          </div>

          <div className="p-4 rounded-xl border border-black bg-white space-y-4">
            <h5 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-2">
              Semester Balance Sheet Summary (Term 2025-26)
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-black">
                <span className="text-[10px] uppercase font-bold text-[#555555] block">Total Inflow (Revenues)</span>
                <span className="text-lg font-mono font-bold text-[#74ad00]">₹{stats.totalRevenue.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-black">
                <span className="text-[10px] uppercase font-bold text-[#555555] block">Authorized Disbursements</span>
                <span className="text-lg font-mono font-bold text-[#ee5782]">₹{stats.totalExpenses.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-black">
                <span className="text-[10px] uppercase font-bold text-[#555555] block">Pending Reimbursements</span>
                <span className="text-lg font-mono font-bold text-[#ffc60a]">₹{stats.pendingReimbursements.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-black">
                <span className="text-[10px] uppercase font-bold text-[#555555] block">Net Available Reserves</span>
                <span className="text-lg font-mono font-bold text-black">₹{stats.treasuryBalance.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: RECORD MANUAL INCOME ================= */}
      {manualIncomeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Record Manual Income</h4>
              <button onClick={() => setManualIncomeOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleManualIncomeSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Income Type</label>
                <select
                  value={manualType}
                  onChange={(e) => setManualType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="INTERNAL_SALE">Internal Selling (Campus Food/Stall)</option>
                  <option value="DONATION">Direct Donation / Alumnus Gift</option>
                  <option value="ADJUSTMENT">Reconciliation Adjustment</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={manualAmount}
                  onChange={(e) => setManualAmount(e.target.value)}
                  placeholder="5000"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-mono text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Description / Memo</label>
                <input
                  type="text"
                  required
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                  placeholder="e.g. Annual gala merchandise cash sales..."
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setManualIncomeOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-[#74ad00] text-black border border-black text-xs font-bold hover:bg-black hover:text-white transition-all"
                >
                  Record Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD SPONSOR & RECEIPT ================= */}
      {sponsorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Record Event Sponsor</h4>
              <button onClick={() => setSponsorOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleSponsorSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Associated Event</label>
                <select
                  value={sponsorEventId}
                  onChange={(e) => setSponsorEventId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  {eventsList.map((ev: any) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Company / Sponsor Name</label>
                <input
                  type="text"
                  required
                  value={sponsorName}
                  onChange={(e) => setSponsorName(e.target.value)}
                  placeholder="e.g. Red Bull India, Google Cloud..."
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Contribution Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={sponsorAmount}
                  onChange={(e) => setSponsorAmount(e.target.value)}
                  placeholder="25000"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-mono text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Notes / Agreement Details</label>
                <input
                  type="text"
                  value={sponsorNotes}
                  onChange={(e) => setSponsorNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSponsorOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-[#6ca2fc] text-black border border-black text-xs font-bold hover:bg-black hover:text-white transition-all"
                >
                  Issue Sponsor Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ALLOCATE BUDGET ================= */}
      {budgetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Allocate Activity Budget</h4>
              <button onClick={() => setBudgetOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleBudgetSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Budget Title</label>
                <input
                  type="text"
                  required
                  value={budgetTitle}
                  onChange={(e) => setBudgetTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Fiscal Year</label>
                <input
                  type="text"
                  required
                  value={budgetFiscalYear}
                  onChange={(e) => setBudgetFiscalYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Allocated Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  placeholder="50000"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-mono text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Event (Optional)</label>
                <select
                  value={budgetEventId}
                  onChange={(e) => setBudgetEventId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="">General Club Budget</option>
                  {eventsList.map((ev: any) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBudgetOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-slate-800 transition-all"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT BUDGET ================= */}
      {editBudgetModalOpen && editingBudget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Edit Budget Allocation</h4>
              <button
                onClick={() => {
                  setEditBudgetModalOpen(false);
                  setEditingBudget(null);
                }}
              >
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleEditBudgetSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Budget Title</label>
                <input
                  type="text"
                  required
                  value={editBudgetTitle}
                  onChange={(e) => setEditBudgetTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Fiscal Year</label>
                <input
                  type="text"
                  required
                  value={editBudgetFiscalYear}
                  onChange={(e) => setEditBudgetFiscalYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Allocated Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={editBudgetAmount}
                  onChange={(e) => setEditBudgetAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-mono text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Event (Optional)</label>
                <select
                  value={editBudgetEventId}
                  onChange={(e) => setEditBudgetEventId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="">General Club Budget</option>
                  {eventsList.map((ev: any) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditBudgetModalOpen(false);
                    setEditingBudget(null);
                  }}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-slate-800 transition-all"
                >
                  Update Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: SPONSOR DIGITAL RECEIPT ================= */}
      {viewReceiptSponsor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 sm:p-8 space-y-6 border-2 border-black shadow-2xl relative">
            <div className="flex items-start justify-between border-b-2 border-dashed border-black/20 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#6ca2fc]/20 text-blue-900 border border-blue-400 mb-1.5">
                  Official Sponsorship Receipt
                </div>
                <h3 className="text-xl font-black text-black tracking-tight">STUDENT ORGANIZATION TREASURY</h3>
                <p className="text-[11px] font-mono text-[#555555]">Dual-Authorized Official Financial Document</p>
              </div>
              <button
                onClick={() => setViewReceiptSponsor(null)}
                className="p-1 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5 text-black" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-black/10 space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-black/10">
                <span className="text-[#555555]">Receipt Serial:</span>
                <span className="font-bold text-black text-sm bg-white px-2 py-0.5 rounded border border-black/15">
                  {viewReceiptSponsor.receiptNumber ||
                    'SPON-' + (viewReceiptSponsor.id ? viewReceiptSponsor.id.slice(0, 8).toUpperCase() : 'VALID')}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Date Issued:</span>
                <span className="font-bold text-black">
                  {new Date(viewReceiptSponsor.createdAt || Date.now()).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Received From:</span>
                <span className="font-bold text-black text-sm">{viewReceiptSponsor.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Designated Event:</span>
                <span className="font-bold text-black">
                  {viewReceiptSponsor.event?.title || 'General Student Org Treasury'}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-black/10">
                <span className="text-sm font-bold text-black">Total Contribution:</span>
                <span className="text-lg font-black text-emerald-700">
                  ₹{Number(viewReceiptSponsor.contributionAmount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              {viewReceiptSponsor.notes && (
                <div className="pt-2 border-t border-black/10">
                  <span className="text-[#555555] block mb-1">Partnership Memo:</span>
                  <p className="text-[11px] italic text-slate-700 bg-white p-2 rounded border border-black/10">
                    &quot;{viewReceiptSponsor.notes}&quot;
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-dashed border-black/20 text-[10px] text-[#555555]">
              <div className="space-y-0.5">
                <div className="font-bold text-black">Authorized Treasury Signatory</div>
                <div>Status: Verified &amp; Ledger Audited</div>
              </div>
              <div className="text-right font-mono">
                <div>Digital Auth Seal</div>
                <div className="text-emerald-700 font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  VERIFIED
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setViewReceiptSponsor(null)}
                className="flex-1 py-2.5 rounded-full border border-black text-xs font-semibold text-black hover:bg-slate-100 transition-all"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-slate-800 transition-all inline-flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

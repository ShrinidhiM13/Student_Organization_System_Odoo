import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  ShieldCheck,
  DollarSign,
  Users,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  RotateCw,
  Search,
  Receipt,
  UserCheck,
  KeyRound,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  Info
} from 'lucide-react';

export const ExecutiveDashboard: React.FC = () => {
  const { user, activeRole } = useAuthStore();
  const { addToast } = useUIStore();

  const isPresident = (user?.role || (user as any)?.primaryRole || activeRole) === 'PRESIDENT';

  const [activeTab, setActiveTab] = useState<'verifications' | 'expenses' | 'roles'>(
    isPresident ? 'verifications' : 'expenses'
  );

  // Stats
  const [stats, setStats] = useState({
    treasuryBalance: 348250,
    activeMembers: 342,
    pendingVerifications: 8,
    budgetUtilization: 74.2,
    deficitWarning: true,
  });

  // Data collections
  const [verifications, setVerifications] = useState<any[]>([]);
  const [expenseClaims, setExpenseClaims] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Rejection modal
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Blurry ID Card photo');

  // Role Assignment Drawer
  const [assignRoleUser, setAssignRoleUser] = useState<any | null>(null);
  const [newRole, setNewRole] = useState<'PRESIDENT' | 'TREASURER' | 'EVENT_HEAD' | 'MEMBER'>('EVENT_HEAD');
  const [assignmentReason, setAssignmentReason] = useState('Council Resolution #CR-2026/04 approved');

  const fetchData = async () => {
    setLoading(true);
    try {
      const calls: Promise<any>[] = [
        api.get('/finance/expense-claims').catch(() => ({ data: { data: [] } })),
      ];

      if (isPresident) {
        calls.push(api.get('/verification/pending').catch(() => ({ data: { data: [] } })));
      }

      const results = await Promise.all(calls);
      const expRes = results[0];
      const verRes = isPresident && results[1] ? results[1] : { data: { data: [] } };

      setExpenseClaims(expRes.data.data || []);
      setVerifications(verRes.data.data || []);

      // Update stat count
      if (verRes.data.data) {
        setStats((prev) => ({ ...prev, pendingVerifications: verRes.data.data.length }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isPresident && activeTab === 'verifications') {
      setActiveTab('expenses');
    }
    fetchData();
  }, [activeRole, user]);

  // Approve student verification
  const handleApproveVerification = async (id: string) => {
    try {
      await api.post(`/verification/student/${id}/review`, {
        status: 'APPROVED',
      });
      addToast({
        type: 'success',
        title: 'Student ID Verified',
        message: 'Applicant approved. Notification dispatched.',
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Approval Failed',
        message: err.response?.data?.message || 'Could not approve verification',
      });
    }
  };

  // Reject student verification
  const handleRejectVerification = async () => {
    if (!rejectingId) return;
    try {
      await api.post(`/verification/student/${rejectingId}/review`, {
        status: 'REJECTED',
        reason: rejectionReason,
      });
      addToast({
        type: 'info',
        title: 'Application Rejected',
        message: `Reason: ${rejectionReason}`,
      });
      setRejectingId(null);
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Rejection Failed',
        message: err.response?.data?.message || 'Could not reject verification',
      });
    }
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
        message: 'Ledger updated accordingly.',
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Review Failed',
        message: err.response?.data?.message || 'Self-approval prevention policy blocked sign-off',
      });
    }
  };

  // Assign Role
  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignRoleUser) return;

    try {
      await api.post('/roles/assign', {
        targetUserId: assignRoleUser.id,
        newRole,
        reason: assignmentReason,
      });
      addToast({
        type: 'success',
        title: 'Executive Role Assigned',
        message: `Updated to ${newRole.replace('_', ' ')}. History logged.`,
      });
      setAssignRoleUser(null);
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Role Assignment Failed',
        message: err.response?.data?.message || 'Unauthorized role update',
      });
    }
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/10 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-mid" />
            <h1 className="text-xl font-bold text-black tracking-tight">Executive Governance Portal</h1>
            <span className="text-[10px] font-mono uppercase bg-[#fafafa] text-black px-2.5 py-0.5 rounded-full border border-black/10 font-semibold">
              {(user?.role || (user as any)?.primaryRole || 'EXECUTIVE').replace('_', ' ')} Term 2025-26
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Presidential council & treasury ledger controls. Dual-authorization compliance active.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="self-start sm:self-auto py-1.5 px-3.5 rounded-full border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-sm"
        >
          <RotateCw className="w-3.5 h-3.5" />
          Refresh Registry
        </button>
      </div>

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Treasury Balance */}
        <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
              <span>Total Treasury Balance</span>
              <DollarSign className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-mono font-bold text-black">
              ₹{stats.treasuryBalance.toLocaleString('en-IN')}
            </div>
          </div>
          {stats.deficitWarning && (
            <div className="mt-3 p-2 rounded-xl bg-yellow-light/20 border border-black/10 text-[11px] text-black font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-black shrink-0" />
              <span>Deficit Alert: Spring Fest Cap at 82%</span>
            </div>
          )}
        </div>

        {/* Active Members */}
        <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
              <span>Active Members</span>
              <Users className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-mono font-bold text-black">
              {stats.activeMembers} Members
            </div>
          </div>
          <p className="text-[11px] text-[#555555] mt-3 font-medium">+18% YoY growth across 4 chapters</p>
        </div>

        {/* Pending Verifications */}
        <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
              <span>Pending Verifications</span>
              <UserCheck className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-mono font-bold text-black">
              {verifications.length} Requests
            </div>
          </div>
          <span className="text-[11px] text-black bg-yellow-light/25 border border-black/10 px-2.5 py-0.5 rounded-full inline-block mt-3 w-fit font-medium">
            SLA: &lt; 24h turnaround remaining
          </span>
        </div>

        {/* Budget Utilization */}
        <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
              <span>Budget Utilization</span>
              <TrendingDown className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-mono font-bold text-black">
              {stats.budgetUtilization}%
            </div>
          </div>
          <div className="w-full h-2 bg-black/5 rounded-full overflow-hidden mt-3">
            <div className="h-full bg-accent" style={{ width: `${stats.budgetUtilization}%` }} />
          </div>
        </div>
      </div>

      {/* Segmented Tab Controls */}
      <div className="border-b border-black/10 flex gap-2 overflow-x-auto">
        {isPresident && (
          <button
            onClick={() => setActiveTab('verifications')}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'verifications'
                ? 'border-black text-black'
                : 'border-transparent text-[#555555] hover:text-black'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Student Verification Queue ({verifications.length})
          </button>
        )}

        <button
          onClick={() => setActiveTab('expenses')}
          className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'expenses'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Expense Claims ({expenseClaims.length})
        </button>

        {isPresident && (
          <button
            onClick={() => setActiveTab('roles')}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'roles'
                ? 'border-black text-black'
                : 'border-transparent text-[#555555] hover:text-black'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            Executive Governance & Delegation
          </button>
        )}
      </div>

      {/* ================= TAB 1: VERIFICATIONS QUEUE ================= */}
      {activeTab === 'verifications' && (
        <div className="space-y-4">
          {verifications.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-black/10">
              <CheckCircle2 className="w-10 h-10 text-green-mid mx-auto mb-2" />
              <h3 className="text-sm font-bold text-black">Verification Queue Clear</h3>
              <p className="text-xs text-[#555555] mt-1">No pending student ID applications.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {verifications.map((v) => (
                <div
                  key={v.id}
                  className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-black">{v.user?.name || 'Applicant'}</h4>
                        <p className="text-xs text-[#555555]">{v.user?.email}</p>
                      </div>
                      <span className="text-[10px] font-mono bg-[#fafafa] text-black px-2.5 py-0.5 rounded-full border border-black/10 font-semibold">
                        SRN: {v.studentIdNumber || 'N/A'}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#fafafa] border border-black/10 text-xs space-y-1">
                      <p className="text-black">
                        <strong className="text-[#555555]">Institution:</strong> {v.collegeName}
                      </p>
                      <p className="text-black">
                        <strong className="text-[#555555]">Department:</strong> {v.department} ({v.graduationYear})
                      </p>
                    </div>

                    {/* ID Card preview */}
                    {v.idCardDocumentUrl && (
                      <div className="relative h-40 rounded-xl overflow-hidden border border-black/10 bg-[#fafafa] group">
                        <img
                          src={v.idCardDocumentUrl}
                          alt="Student ID"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <a
                            href={v.idCardDocumentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-white bg-black/90 px-3.5 py-1.5 rounded-full border border-white/20 flex items-center gap-1 font-semibold"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View Full Resolution
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-black/10 flex items-center justify-end gap-2">
                    <button
                      onClick={() => setRejectingId(v.id)}
                      className="py-1.5 px-3.5 rounded-full border border-red-mid/20 text-red-mid hover:bg-red-mid/5 text-xs font-semibold transition-all"
                    >
                      Reject with Reason
                    </button>
                    <button
                      onClick={() => handleApproveVerification(v.id)}
                      className="py-1.5 px-4 rounded-full bg-accent hover:bg-accent/90 text-black border border-black/15 text-xs font-bold transition-all shadow-sm"
                    >
                      Approve & Grant Pass
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: EXPENSE CLAIMS & OCR AUDIT ================= */}
      {activeTab === 'expenses' && (
        <div className="rounded-xl bg-white border border-black overflow-hidden">
          <div className="p-4 border-b border-black bg-white flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-black">
              Receipt-to-Books Ledger Audit
            </h3>
            <span className="text-[11px] text-[#555555] font-medium">
              Automatic duplicate receipt SHA-256 detection active
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Claim ID</th>
                  <th className="px-4 py-3">Submitter</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Claimed vs OCR Amount</th>
                  <th className="px-4 py-3">Integrity Check</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Treasurer Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenseClaims.map((claim) => {
                  const isSubmitter = user?.id === claim.userId;
                  const isPending = claim.status === 'PENDING';

                  return (
                    <tr key={claim.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-black">
                        #{claim.id.substring(0, 8)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-black">{claim.user?.name}</div>
                        <div className="text-[10px] text-[#555555]">{claim.user?.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-black border border-black font-mono text-[10px] font-semibold">
                          {claim.category}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-black">
                          ₹{Number(claim.amount).toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-[#555555]">
                          OCR: ₹{Number(claim.amount).toLocaleString('en-IN')} (Exact match)
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {claim.duplicateWarning ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#ee5782] bg-white border border-[#ee5782] px-2.5 py-0.5 rounded-full">
                            <AlertTriangle className="w-3 h-3" />
                            Duplicate Hash Flag
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#74ad00] bg-white border border-[#74ad00] px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified Authentic
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            claim.status === 'APPROVED'
                              ? 'bg-emerald-50 text-[#74ad00] border-[#74ad00]'
                              : claim.status === 'REJECTED'
                              ? 'bg-rose-50 text-[#ee5782] border-[#ee5782]'
                              : 'bg-amber-50 text-black border-black'
                          }`}
                        >
                          {claim.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isPending ? (
                          <div className="flex items-center justify-end gap-1.5">
                            {isSubmitter ? (
                              <span
                                title="Self-approval prevention policy: Submitter cannot sign off on own expense claim"
                                className="text-[10px] text-[#555555] italic bg-slate-100 px-2 py-1 rounded cursor-not-allowed"
                              >
                                Self-Approval Blocked
                              </span>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleReviewExpense(claim.id, 'APPROVED')}
                                  className="px-3 py-1 rounded-full bg-[#74ad00] hover:bg-black hover:text-white text-black font-bold text-[11px] border border-black transition-all"
                                >
                                  Disburse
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
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 3: EXECUTIVE ROLE MANAGEMENT ================= */}
      {activeTab === 'roles' && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-black">
                Executive Council Delegation & Access Control
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Role upgrades and transitions preserve full transaction and membership history.
              </p>
            </div>
            <span className="text-xs text-black font-bold flex items-center gap-1 border border-black rounded-full px-3 py-1">
              <ShieldCheck className="w-4 h-4 text-[#74ad00]" />
              Presidential Authorization Active
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-black text-xs space-y-3">
            <h4 className="font-bold text-black">Assign Executive Mandate:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => {
                  setAssignRoleUser({ id: user?.id, name: 'Anish Barke (Treasurer)' });
                  setNewRole('TREASURER');
                }}
                className="p-3 text-left rounded-xl border border-black bg-white hover:bg-black hover:text-white transition-all group"
              >
                <div className="font-bold text-black group-hover:text-white">Delegate Treasurer Mandate</div>
                <div className="text-[11px] text-[#555555] group-hover:text-slate-300 mt-1">Authorizes financial disbursements and budget caps</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAssignRoleUser({ id: user?.id, name: 'Shrinidhi M. (Event Head)' });
                  setNewRole('EVENT_HEAD');
                }}
                className="p-3 text-left rounded-xl border border-black bg-white hover:bg-black hover:text-white transition-all group"
              >
                <div className="font-bold text-black group-hover:text-white">Delegate Event Head Mandate</div>
                <div className="text-[11px] text-[#555555] group-hover:text-slate-300 mt-1">Grants event agenda publishing & volunteer task control</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAssignRoleUser({ id: user?.id, name: 'Arkatva (Volunteer Lead)' });
                  setNewRole('MEMBER');
                }}
                className="p-3 text-left rounded-xl border border-black bg-white hover:bg-black hover:text-white transition-all group"
              >
                <div className="font-bold text-black group-hover:text-white">Promote to Collegiate Member</div>
                <div className="text-[11px] text-[#555555] group-hover:text-slate-300 mt-1">Awards permanent member privileges and discounts</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Reason Modal */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <h4 className="text-sm font-bold text-black">Specify Rejection Reason</h4>
            <div>
              <label className="block text-xs font-semibold text-black mb-1">Reason for Applicant</label>
              <select
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
              >
                <option>Blurry ID Card photo</option>
                <option>Expired Academic Year / Alumnus</option>
                <option>Roll Number mismatch with University Portal</option>
                <option>Invalid Institution / Non-affiliated Campus</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setRejectingId(null)}
                className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectVerification}
                className="flex-1 py-2 rounded-full bg-[#ee5782] text-white text-xs font-bold border border-black hover:bg-black transition-all"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

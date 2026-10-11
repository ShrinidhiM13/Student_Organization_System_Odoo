import React, { useState, useMemo } from 'react';
import { ShieldCheck, RotateCw, Search, CheckCircle2, History, X, KeyRound, Lock } from 'lucide-react';
import { api } from '../../lib/api';
import { useUIStore } from '../../stores/uiStore';
import {
  useUsersRosterQuery,
  useRoleHistoryQuery,
  useRateLimitQuery,
  useInvalidateExecutiveQueries,
} from '../../queries/executiveQueries';

interface RolesGovernanceTabProps {
  usersList?: any[];
  roleHistory?: any[];
  rateLimitEnabled?: boolean;
  onRefresh?: () => void;
  onToggleRateLimit?: () => Promise<void>;
  rateLimitToggling?: boolean;
  isPresident?: boolean;
}

export const RolesGovernanceTab: React.FC<RolesGovernanceTabProps> = React.memo(({
  usersList: propUsersList,
  roleHistory: propRoleHistory,
  rateLimitEnabled: propRateLimitEnabled,
  onRefresh: propOnRefresh,
  onToggleRateLimit: propOnToggleRateLimit,
  rateLimitToggling: propRateLimitToggling,
  isPresident = true,
}) => {
  const { addToast } = useUIStore();
  const invalidate = useInvalidateExecutiveQueries();

  const {
    data: qUsers = [],
    refetch: refetchUsers,
    isFetching: fetchingUsers,
    isLoading,
  } = useUsersRosterQuery(!propUsersList && isPresident);

  const { data: qHistory = [], refetch: refetchHistory } = useRoleHistoryQuery(
    !propRoleHistory && isPresident
  );

  const { data: qRateLimit, refetch: refetchRateLimit } = useRateLimitQuery(
    propRateLimitEnabled === undefined && isPresident
  );

  const usersList = propUsersList || qUsers;
  const roleHistory = propRoleHistory || qHistory;
  const rateLimitEnabled = propRateLimitEnabled ?? (qRateLimit?.enabled ?? true);

  const [toggling, setToggling] = useState(false);
  const rateLimitToggling = propRateLimitToggling || toggling;

  const onRefresh = () => {
    if (propOnRefresh) {
      propOnRefresh();
    } else {
      refetchUsers();
      refetchHistory();
      refetchRateLimit();
      invalidate.invalidateUsers();
    }
  };

  const onToggleRateLimit = async () => {
    if (propOnToggleRateLimit) {
      return propOnToggleRateLimit();
    }
    setToggling(true);
    try {
      const nextState = !rateLimitEnabled;
      await api.post('/roles/rate-limit', { enabled: nextState });
      addToast({
        type: 'success',
        title: 'Rate Limit Policy Updated',
        message: nextState ? 'Rate limiting active.' : 'Rate limiting disabled.',
      });
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update rate limit policy',
      });
    } finally {
      setToggling(false);
    }
  };

  const [userSearch, setUserSearch] = useState('');
  const [assignRoleUser, setAssignRoleUser] = useState<any | null>(null);
  const [newRole, setNewRole] = useState('MEMBER');
  const [roleReason, setRoleReason] = useState('Executive mandate update');
  const [assigningRole, setAssigningRole] = useState(false);

  const [resetPasswordUser, setResetPasswordUser] = useState<any | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);

  // Search filtered users
  const filteredUsers = useMemo(() => {
    if (!userSearch.trim()) return usersList;
    const q = userSearch.toLowerCase();
    return usersList.filter(
      (u: any) => (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q)
    );
  }, [usersList, userSearch]);

  const handleAssignRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignRoleUser) return;
    setAssigningRole(true);

    try {
      await api.post('/roles/assign', {
        targetUserId: assignRoleUser.id,
        newRole,
        reason: roleReason,
      });
      addToast({
        type: 'success',
        title: 'Role Assigned',
        message: `${assignRoleUser.name} updated to ${newRole}.`,
      });
      setAssignRoleUser(null);
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        message: err.response?.data?.message || 'Could not assign role',
      });
    } finally {
      setAssigningRole(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordUser || !newPassword) return;
    setResettingPassword(true);

    try {
      await api.post(`/roles/users/${resetPasswordUser.id}/reset-password`, {
        newPassword,
      });
      addToast({
        type: 'success',
        title: 'Password Reset',
        message: `Password reset successfully for ${resetPasswordUser.name}.`,
      });
      setResetPasswordUser(null);
      setNewPassword('');
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Reset Failed',
        message: err.response?.data?.message || 'Could not reset password',
      });
    } finally {
      setResettingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Security & System Policy Card */}
      <div className="p-6 rounded-xl bg-white border border-black space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/10 pb-4">
          <div>
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-black" />
              Presidential Governance &amp; Security Controls
            </h3>
            <p className="text-xs text-[#555555] mt-0.5">
              Enforce role-based access control, presidential rate limit governance, and audit trails.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={fetchingUsers}
              className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
            >
              <RotateCw className={`w-3.5 h-3.5 ${fetchingUsers ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-black bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-black flex items-center gap-2">
              <Lock className="w-4 h-4 text-black" />
              Organization Security Policy: Rate Limiting
            </div>
            <p className="text-[11px] text-[#555555]">
              {rateLimitEnabled
                ? 'Rate limiting is currently ACTIVE across all public authentication, payment, and QR validation endpoints.'
                : 'Rate limiting is currently DISABLED. High-concurrency throughput is enabled for stress testing.'}
            </p>
          </div>

          <button
            onClick={onToggleRateLimit}
            disabled={rateLimitToggling}
            className={`py-1.5 px-4 rounded-full text-xs font-bold transition-all border border-black self-start sm:self-auto shadow-xs ${
              rateLimitEnabled
                ? 'bg-[#74ad00] text-black hover:bg-black hover:text-white'
                : 'bg-black text-white hover:bg-[#74ad00] hover:text-black'
            }`}
          >
            {rateLimitToggling ? 'Updating...' : rateLimitEnabled ? 'Enforce Policy: Active' : 'Enable Rate Limiting'}
          </button>
        </div>
      </div>

      {/* User Directory & Role Assignment Roster */}
      <div className="p-6 rounded-xl bg-white border border-black space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-black">Member &amp; Officer Directory ({usersList.length})</h4>
            <p className="text-xs text-[#555555] mt-0.5">
              Assign leadership mandates, delegate operational responsibilities, or issue password resets.
            </p>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
            <input
              type="text"
              placeholder="Search by name, email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full border border-black/20 focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2.5">User</th>
                <th className="px-3 py-2.5">Current Role</th>
                <th className="px-3 py-2.5">Student Status</th>
                <th className="px-3 py-2.5">Pass ID</th>
                <th className="px-3 py-2.5 text-right">Mandates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                    Loading member roster...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                    No users matching criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u: any) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3">
                      <div className="font-bold text-black">{u.name}</div>
                      <div className="text-[11px] font-mono text-[#555555]">{u.email}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded-full border border-black/20 bg-slate-100 text-black">
                        {(u.primaryRole || u.role || 'MEMBER').replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {u.isStudentVerified ? (
                        <span className="inline-flex items-center gap-1 text-[#74ad00] font-bold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="text-[#555555] text-[11px]">Unverified</span>
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#555555]">
                      {u.studentId ? `#${u.studentId}` : '—'}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setAssignRoleUser(u);
                            setNewRole(u.primaryRole || u.role || 'MEMBER');
                          }}
                          className="px-2.5 py-1 rounded-full border border-black bg-white hover:bg-black hover:text-white text-[11px] font-bold transition-all shadow-2xs"
                        >
                          Change Role
                        </button>
                        <button
                          onClick={() => {
                            setResetPasswordUser(u);
                            setNewPassword('');
                          }}
                          className="p-1 rounded-full border border-black/20 hover:border-black text-[#555555] hover:text-black transition-all"
                          title="Reset Password"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Change Audit Trail */}
      <div className="p-6 rounded-xl bg-white border border-black space-y-4 shadow-xs">
        <div className="flex items-center gap-2 border-b border-black/10 pb-3">
          <History className="w-4 h-4 text-black" />
          <h4 className="text-sm font-bold text-black">Governance Audit Trail ({roleHistory.length})</h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2.5">Timestamp</th>
                <th className="px-3 py-2.5">User Modified</th>
                <th className="px-3 py-2.5">Role Transition</th>
                <th className="px-3 py-2.5">Authorized By</th>
                <th className="px-3 py-2.5">Resolution Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roleHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                    No role adjustments logged in this governance cycle.
                  </td>
                </tr>
              ) : (
                roleHistory.map((h: any) => (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-mono text-[11px] text-[#555555]">
                      {new Date(h.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-3 py-3 font-bold text-black">{h.user?.name || h.user?.email}</td>
                    <td className="px-3 py-3">
                      <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded border border-black/10">
                        {h.oldRole} &rarr; {h.newRole}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[11px] text-black">
                      {h.assignedBy?.name || h.assignedBy?.email || 'System Authority'}
                    </td>
                    <td className="px-3 py-3 text-[11px] text-[#555555]">{h.reason || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: ASSIGN ROLE ================= */}
      {assignRoleUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Update Mandate &amp; Role</h4>
              <button onClick={() => setAssignRoleUser(null)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleAssignRoleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Target Account</label>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-black font-semibold text-black">
                  {assignRoleUser.name} ({assignRoleUser.email})
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">New Role Mandate</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="PRESIDENT">PRESIDENT (Presidential Command)</option>
                  <option value="TREASURER">TREASURER (Financial Ledger &amp; Approvals)</option>
                  <option value="EVENT_HEAD">EVENT_HEAD (Event Agenda &amp; QR Desk)</option>
                  <option value="MEMBER">MEMBER (Collegiate Member)</option>
                  <option value="VOLUNTEER">VOLUNTEER (Operational Crew)</option>
                  <option value="BUYER_VISITOR">BUYER_VISITOR (Visitor / External)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Mandate Reason</label>
                <input
                  type="text"
                  required
                  value={roleReason}
                  onChange={(e) => setRoleReason(e.target.value)}
                  placeholder="e.g. Annual council election resolution"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignRoleUser(null)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigningRole}
                  className="flex-1 py-2 rounded-full bg-[#6ca2fc] text-black border border-black text-xs font-bold hover:bg-black hover:text-white transition-all disabled:opacity-50"
                >
                  {assigningRole ? 'Assigning...' : 'Confirm Mandate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: RESET PASSWORD ================= */}
      {resetPasswordUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Reset Account Password</h4>
              <button onClick={() => setResetPasswordUser(null)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Account</label>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-black font-semibold text-black">
                  {resetPasswordUser.name} ({resetPasswordUser.email})
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">New Temporary Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 chars)"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none font-mono"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetPasswordUser(null)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resettingPassword}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
                >
                  {resettingPassword ? 'Updating...' : 'Set Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
});

RolesGovernanceTab.displayName = 'RolesGovernanceTab';

import React, { useState } from 'react';
import { FileText, ExternalLink, RotateCw, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useUIStore } from '../../stores/uiStore';
import { usePendingVerificationsQuery, useInvalidateExecutiveQueries } from '../../queries/executiveQueries';

interface VerificationsTabProps {
  verifications?: any[];
  volunteerApps?: any[];
  onRefresh?: () => void;
  setVerifications?: React.Dispatch<React.SetStateAction<any[]>>;
  setVolunteerApps?: React.Dispatch<React.SetStateAction<any[]>>;
  setStats?: React.Dispatch<React.SetStateAction<any>>;
  isPresident?: boolean;
}

export const VerificationsTab: React.FC<VerificationsTabProps> = React.memo(({
  verifications: propVerifications,
  volunteerApps: propVolunteerApps,
  onRefresh: propOnRefresh,
  setVerifications: propSetVerifications,
  setVolunteerApps: propSetVolunteerApps,
  setStats: propSetStats,
}) => {
  const { addToast } = useUIStore();
  const invalidate = useInvalidateExecutiveQueries();

  const {
    data: queryData,
    isLoading,
    isFetching,
    refetch,
  } = usePendingVerificationsQuery(!propVerifications);

  const [localStudents, setLocalStudents] = useState<any[] | null>(null);
  const [localVolunteers, setLocalVolunteers] = useState<any[] | null>(null);

  const verifications =
    localStudents ?? propVerifications ?? (queryData?.students || []);
  const volunteerApps =
    localVolunteers ?? propVolunteerApps ?? (queryData?.volunteers || []);

  const [verificationSubTab, setVerificationSubTab] = useState<'students' | 'volunteers'>('students');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectingType, setRejectingType] = useState<'student' | 'volunteer'>('student');
  const [rejectionReason, setRejectionReason] = useState('Blurry ID Card photo');

  const onRefresh = () => {
    if (propOnRefresh) {
      propOnRefresh();
    } else {
      setLocalStudents(null);
      setLocalVolunteers(null);
      refetch();
      invalidate.invalidateVerifications();
    }
  };

  // Approve student verification
  const handleApproveVerification = async (id: string) => {
    if (propSetVerifications) {
      propSetVerifications((prev) =>
        prev.map((v: any) => (v.id === id ? { ...v, status: 'APPROVED' } : v))
      );
    } else {
      setLocalStudents((prev) =>
        (prev || verifications).map((v: any) => (v.id === id ? { ...v, status: 'APPROVED' } : v))
      );
    }

    if (propSetStats) {
      propSetStats((prev: any) => ({
        ...prev,
        pendingVerifications: Math.max(0, (prev?.pendingVerifications || 1) - 1),
      }));
    }

    try {
      await api.post(`/verification/student/${id}/review`, { status: 'APPROVED' });
      addToast({
        type: 'success',
        title: 'ID Verification Approved',
        message: 'Member status active and official Student ID pass issued.',
      });
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Approval Failed',
        message: err.response?.data?.message || 'Could not approve verification',
      });
      onRefresh();
    }
  };

  // Approve volunteer verification
  const handleApproveVolunteer = async (id: string) => {
    if (propSetVolunteerApps) {
      propSetVolunteerApps((prev) =>
        prev.map((v: any) => (v.id === id ? { ...v, status: 'APPROVED' } : v))
      );
    } else {
      setLocalVolunteers((prev) =>
        (prev || volunteerApps).map((v: any) => (v.id === id ? { ...v, status: 'APPROVED' } : v))
      );
    }

    if (propSetStats) {
      propSetStats((prev: any) => ({
        ...prev,
        pendingVerifications: Math.max(0, (prev?.pendingVerifications || 1) - 1),
      }));
    }

    try {
      await api.post(`/verification/volunteer/${id}/review`, { status: 'APPROVED' });
      addToast({
        type: 'success',
        title: 'Volunteer Crew Approved',
        message: 'Volunteer pass active. Appointed to operational crew.',
      });
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Approval Failed',
        message: err.response?.data?.message || 'Could not approve volunteer',
      });
      onRefresh();
    }
  };

  // Reject verification (Student or Volunteer)
  const handleRejectVerification = async () => {
    if (!rejectingId) return;
    const currentId = rejectingId;
    const currentType = rejectingType;

    if (currentType === 'volunteer') {
      if (propSetVolunteerApps) {
        propSetVolunteerApps((prev) =>
          prev.map((v: any) => (v.id === currentId ? { ...v, status: 'REJECTED' } : v))
        );
      } else {
        setLocalVolunteers((prev) =>
          (prev || volunteerApps).map((v: any) => (v.id === currentId ? { ...v, status: 'REJECTED' } : v))
        );
      }
    } else {
      if (propSetVerifications) {
        propSetVerifications((prev) =>
          prev.map((v: any) => (v.id === currentId ? { ...v, status: 'REJECTED' } : v))
        );
      } else {
        setLocalStudents((prev) =>
          (prev || verifications).map((v: any) => (v.id === currentId ? { ...v, status: 'REJECTED' } : v))
        );
      }
    }

    if (propSetStats) {
      propSetStats((prev: any) => ({
        ...prev,
        pendingVerifications: Math.max(0, (prev?.pendingVerifications || 1) - 1),
      }));
    }
    setRejectingId(null);

    try {
      const endpoint =
        currentType === 'volunteer'
          ? `/verification/volunteer/${currentId}/review`
          : `/verification/student/${currentId}/review`;

      await api.post(endpoint, {
        status: 'REJECTED',
        reason: rejectionReason,
        rejectionReason,
      });
      addToast({
        type: 'info',
        title: `${currentType === 'volunteer' ? 'Volunteer' : 'Student'} Application Rejected`,
        message: `Reason: ${rejectionReason}`,
      });
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Rejection Failed',
        message: err.response?.data?.message || 'Could not reject application',
      });
      onRefresh();
    }
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-black space-y-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-black flex items-center gap-2">
            <FileText className="w-5 h-5 text-black" />
            Verification Review Hub
          </h3>
          <p className="text-xs text-[#555555] mt-0.5">
            Evaluate government/university ID photos and volunteer crew qualifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={isFetching}
            className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh Queue
          </button>
        </div>
      </div>

      {/* Sub-tabs selector */}
      <div className="flex gap-2 border-b border-black/10 pb-3">
        <button
          onClick={() => setVerificationSubTab('students')}
          className={`py-1.5 px-4 rounded-full text-xs font-bold transition-all ${
            verificationSubTab === 'students'
              ? 'bg-black text-white'
              : 'bg-slate-50 hover:bg-slate-100 text-[#555555]'
          }`}
        >
          Student ID Approvals ({verifications.length})
        </button>
        <button
          onClick={() => setVerificationSubTab('volunteers')}
          className={`py-1.5 px-4 rounded-full text-xs font-bold transition-all ${
            verificationSubTab === 'volunteers'
              ? 'bg-black text-white'
              : 'bg-slate-50 hover:bg-slate-100 text-[#555555]'
          }`}
        >
          Volunteer Applications ({volunteerApps.length})
        </button>
      </div>

      {/* SUB-TAB 1: Student ID Verifications */}
      {verificationSubTab === 'students' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2.5">Student Name</th>
                <th className="px-3 py-2.5">College Email</th>
                <th className="px-3 py-2.5">Uploaded ID Card Document</th>
                <th className="px-3 py-2.5">Submitted On</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                    Loading student verifications...
                  </td>
                </tr>
              ) : verifications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                    No student verifications pending review.
                  </td>
                </tr>
              ) : (
                verifications.map((item: any) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold text-black">{item.user?.name || item.fullName || 'Student'}</td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#555555]">{item.user?.email || item.email}</td>
                    <td className="px-3 py-3">
                      {item.idCardUrl ? (
                        <a
                          href={item.idCardUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#6ca2fc] hover:underline font-semibold"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View ID Document
                          <ExternalLink className="w-3 h-3 ml-0.5" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-[#777777] italic">No document attached</span>
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#555555]">
                      {new Date(item.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          item.status === 'APPROVED'
                            ? 'bg-[#74ad00]/20 text-black border-black'
                            : item.status === 'REJECTED'
                            ? 'bg-[#ee5782]/20 text-[#ee5782] border-[#ee5782]'
                            : 'bg-[#ffc60a]/20 text-black border-black'
                        }`}
                      >
                        {item.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      {(!item.status || item.status === 'PENDING') ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleApproveVerification(item.id)}
                            className="px-3 py-1 rounded-full bg-[#74ad00] text-black border border-black hover:bg-black hover:text-white text-[11px] font-bold transition-all shadow-2xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              setRejectingId(item.id);
                              setRejectingType('student');
                            }}
                            className="px-3 py-1 rounded-full border border-black text-black hover:bg-[#ee5782] hover:text-white hover:border-[#ee5782] text-[11px] font-semibold transition-all shadow-2xs"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#555555] font-medium">Processed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-TAB 2: Volunteer Applications */}
      {verificationSubTab === 'volunteers' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2.5">Applicant</th>
                <th className="px-3 py-2.5">Email</th>
                <th className="px-3 py-2.5">Skills &amp; Motivation</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                    Loading volunteer queue...
                  </td>
                </tr>
              ) : volunteerApps.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                    No volunteer applications pending review.
                  </td>
                </tr>
              ) : (
                volunteerApps.map((app: any) => (
                  <tr key={app.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold text-black">{app.user?.name || app.fullName || 'Volunteer'}</td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#555555]">{app.user?.email || app.email}</td>
                    <td className="px-3 py-3 max-w-xs">
                      <div className="font-semibold text-black text-[11px]">{app.skills || 'Event Operations Crew'}</div>
                      <div className="text-[10px] text-[#555555] line-clamp-1">{app.motivation || app.notes || '—'}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          app.status === 'APPROVED'
                            ? 'bg-[#74ad00]/20 text-black border-black'
                            : app.status === 'REJECTED'
                            ? 'bg-[#ee5782]/20 text-[#ee5782] border-[#ee5782]'
                            : 'bg-[#ffc60a]/20 text-black border-black'
                        }`}
                      >
                        {app.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      {(!app.status || app.status === 'PENDING') ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleApproveVolunteer(app.id)}
                            className="px-3 py-1 rounded-full bg-[#74ad00] text-black border border-black hover:bg-black hover:text-white text-[11px] font-bold transition-all shadow-2xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              setRejectingId(app.id);
                              setRejectingType('volunteer');
                            }}
                            className="px-3 py-1 rounded-full border border-black text-black hover:bg-[#ee5782] hover:text-white hover:border-[#ee5782] text-[11px] font-semibold transition-all shadow-2xs"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#555555] font-medium">Processed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= MODAL: REJECTION REASON ================= */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">
                Reject {rejectingType === 'volunteer' ? 'Volunteer' : 'Student'} Application
              </h4>
              <button onClick={() => setRejectingId(null)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Reason for Rejection</label>
                <select
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="Blurry ID Card photo">Blurry ID Card photo</option>
                  <option value="Expired Academic Validity">Expired Academic Validity</option>
                  <option value="Name Mismatch with Official Roster">Name Mismatch with Official Roster</option>
                  <option value="Non-institutional Institution Issued">Non-institutional Institution Issued</option>
                  <option value="Volunteer Capacity Already Filled">Volunteer Capacity Already Filled</option>
                  <option value="Incomplete Details Provided">Incomplete Details Provided</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingId(null)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRejectVerification}
                  className="flex-1 py-2 rounded-full bg-[#ee5782] text-white border border-black text-xs font-bold hover:bg-black transition-all"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

VerificationsTab.displayName = 'VerificationsTab';

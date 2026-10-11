import React, { useState, useMemo } from 'react';
import {
  HeartHandshake,
  RotateCw,
  PlusCircle,
  Target,
  TrendingUp,
  Users,
  Search,
  X,
  Calendar,
  CheckCircle2,
  Phone,
  Edit2,
  UserCheck,
  UserPlus,
  Trash2,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  useFundraisingCampaignsQuery,
  useUsersRosterQuery,
  useInvalidateExecutiveQueries,
} from '../../queries/executiveQueries';

interface FundraisingManagementTabProps {
  fundraisingList?: any[];
  isPresident?: boolean;
  onRefresh?: () => void;
  openCreateFundraiserModal?: () => void;
  openEditFundraiserModal?: (campaign: any) => void;
  openAssignHeadModal?: (campaign: any) => void;
  openManageCrewModal?: (campaign: any) => void;
  handleCancelFundraiser?: (campaignId: string) => void;
  handleDeleteFundraiser?: (campaignId: string) => void;
}

export const FundraisingManagementTab: React.FC<FundraisingManagementTabProps> = React.memo(({
  fundraisingList: propFundraisingList,
  isPresident: propIsPresident,
  onRefresh: propOnRefresh,
  openCreateFundraiserModal: propOpenCreateModal,
  openEditFundraiserModal: propOpenEditModal,
  openAssignHeadModal: propOpenAssignHeadModal,
  openManageCrewModal: propOpenManageCrewModal,
  handleCancelFundraiser: propHandleCancel,
  handleDeleteFundraiser: propHandleDelete,
}) => {
  const { user, activeRole } = useAuthStore();
  const { addToast } = useUIStore();
  const invalidate = useInvalidateExecutiveQueries();

  const isPresident =
    propIsPresident ??
    ((user?.role || (user as any)?.primaryRole || activeRole) === 'PRESIDENT');

  const {
    data: qCampaigns = [],
    isLoading,
    isFetching,
    refetch,
  } = useFundraisingCampaignsQuery(!propFundraisingList);

  const { data: usersList = [] } = useUsersRosterQuery(isPresident);

  const fundraisingList = propFundraisingList || qCampaigns;

  const onRefresh = () => {
    if (propOnRefresh) {
      propOnRefresh();
    } else {
      refetch();
      invalidate.invalidateFundraising();
    }
  };

  const [fundraisingSearch, setFundraisingSearch] = useState('');
  const [fundraisingStatusFilter, setFundraisingStatusFilter] = useState<
    'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
  >('ALL');

  // Internal Modals State (used when parent doesn't override with props)
  const [createFundraiserOpen, setCreateFundraiserOpen] = useState(false);
  const [fundraiserTitle, setFundraiserTitle] = useState('');
  const [fundraiserDescription, setFundraiserDescription] = useState('');
  const [fundraiserTarget, setFundraiserTarget] = useState('50000');
  const [fundraiserStartDate, setFundraiserStartDate] = useState('');
  const [fundraiserEndDate, setFundraiserEndDate] = useState('');
  const [fundraiserHeadUserId, setFundraiserHeadUserId] = useState('');
  const [submittingCreate, setSubmittingCreate] = useState(false);

  const [editFundraiserModalOpen, setEditFundraiserModalOpen] = useState(false);
  const [editingFundraiser, setEditingFundraiser] = useState<any | null>(null);
  const [editFundraiserTitle, setEditFundraiserTitle] = useState('');
  const [editFundraiserDescription, setEditFundraiserDescription] = useState('');
  const [editFundraiserTarget, setEditFundraiserTarget] = useState('');
  const [editFundraiserStartDate, setEditFundraiserStartDate] = useState('');
  const [editFundraiserEndDate, setEditFundraiserEndDate] = useState('');
  const [editFundraiserStatus, setEditFundraiserStatus] = useState<'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ACTIVE');
  const [submittingEdit, setSubmittingEdit] = useState(false);

  const [assignFndHeadModalOpen, setAssignFndHeadModalOpen] = useState(false);
  const [selectedFndCampaign, setSelectedFndCampaign] = useState<any | null>(null);
  const [selectedFndHeadUserId, setSelectedFndHeadUserId] = useState('');
  const [submittingHead, setSubmittingHead] = useState(false);

  const [manageFndVolunteersModalOpen, setManageFndVolunteersModalOpen] = useState(false);
  const [selectedFndCampaignForVols, setSelectedFndCampaignForVols] = useState<any | null>(null);
  const [fndVolunteerUserId, setFndVolunteerUserId] = useState('');
  const [fndVolunteerRoleTitle, setFndVolunteerRoleTitle] = useState('Fundraising Crew');
  const [submittingVolunteer, setSubmittingVolunteer] = useState(false);

  // Trigger helpers
  const handleOpenCreate = () => {
    if (propOpenCreateModal) return propOpenCreateModal();
    setFundraiserTitle('');
    setFundraiserDescription('');
    setFundraiserTarget('50000');
    setFundraiserStartDate('');
    setFundraiserEndDate('');
    setFundraiserHeadUserId('');
    setCreateFundraiserOpen(true);
  };

  const handleOpenEdit = (campaign: any) => {
    if (propOpenEditModal) return propOpenEditModal(campaign);
    setEditingFundraiser(campaign);
    setEditFundraiserTitle(campaign.title || '');
    setEditFundraiserDescription(campaign.description || '');
    setEditFundraiserTarget(String(campaign.targetAmount || ''));
    setEditFundraiserStartDate(campaign.startDate ? campaign.startDate.slice(0, 10) : '');
    setEditFundraiserEndDate(campaign.endDate ? campaign.endDate.slice(0, 10) : '');
    setEditFundraiserStatus(campaign.status || 'ACTIVE');
    setEditFundraiserModalOpen(true);
  };

  const handleOpenAssignHead = (campaign: any) => {
    if (propOpenAssignHeadModal) return propOpenAssignHeadModal(campaign);
    setSelectedFndCampaign(campaign);
    setSelectedFndHeadUserId(campaign.headUserId || campaign.headUser?.id || '');
    setAssignFndHeadModalOpen(true);
  };

  const handleOpenManageCrew = (campaign: any) => {
    if (propOpenManageCrewModal) return propOpenManageCrewModal(campaign);
    setSelectedFndCampaignForVols(campaign);
    setFndVolunteerUserId('');
    setFndVolunteerRoleTitle('Fundraising Crew');
    setManageFndVolunteersModalOpen(true);
  };

  const handleCancelFundraiser = async (campaignId: string) => {
    if (propHandleCancel) return propHandleCancel(campaignId);
    const reason = window.prompt('Please enter cancellation reason for this fundraising campaign:');
    if (reason === null) return;
    try {
      await api.post(`/fundraising/${campaignId}/cancel`, { reason });
      addToast({
        type: 'info',
        title: 'Campaign Cancelled',
        message: 'Fundraising campaign marked as cancelled. Financial records preserved.',
      });
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Cancellation Failed',
        message: err.response?.data?.message || 'Could not cancel campaign',
      });
    }
  };

  const handleDeleteFundraiser = async (campaignId: string) => {
    if (propHandleDelete) return propHandleDelete(campaignId);
    if (!window.confirm('Are you sure you want to archive this fundraising campaign?')) return;
    try {
      await api.delete(`/fundraising/${campaignId}`);
      addToast({
        type: 'success',
        title: 'Campaign Archived',
        message: 'Fundraising campaign moved to archived records.',
      });
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Archive Failed',
        message: err.response?.data?.message || 'Could not archive campaign',
      });
    }
  };

  // Submit handlers for internal modals
  const handleCreateFundraiserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = parseFloat(fundraiserTarget);
    if (!fundraiserTitle.trim() || !parsedTarget || parsedTarget <= 0) {
      addToast({ type: 'warning', title: 'Invalid Target', message: 'Target amount must be greater than 0' });
      return;
    }
    setSubmittingCreate(true);
    try {
      await api.post('/fundraising', {
        title: fundraiserTitle.trim(),
        description: fundraiserDescription.trim(),
        targetAmount: parsedTarget,
        startDate: fundraiserStartDate ? new Date(fundraiserStartDate).toISOString() : new Date().toISOString(),
        endDate: fundraiserEndDate ? new Date(fundraiserEndDate).toISOString() : undefined,
        headUserId: fundraiserHeadUserId || undefined,
      });
      addToast({
        type: 'success',
        title: 'Fundraising Campaign Created',
        message: `Campaign "${fundraiserTitle}" created with target ₹${parsedTarget.toLocaleString('en-IN')}.`,
      });
      setCreateFundraiserOpen(false);
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Creation Failed',
        message: err.response?.data?.message || 'Could not create fundraising campaign',
      });
    } finally {
      setSubmittingCreate(false);
    }
  };

  const handleEditFundraiserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFundraiser) return;
    const parsedTarget = parseFloat(editFundraiserTarget);
    if (!parsedTarget || parsedTarget <= 0) return;
    setSubmittingEdit(true);
    try {
      await api.put(`/fundraising/${editingFundraiser.id}`, {
        title: editFundraiserTitle.trim(),
        description: editFundraiserDescription.trim(),
        targetAmount: parsedTarget,
        startDate: editFundraiserStartDate ? new Date(editFundraiserStartDate).toISOString() : undefined,
        endDate: editFundraiserEndDate ? new Date(editFundraiserEndDate).toISOString() : undefined,
        status: editFundraiserStatus,
      });
      addToast({
        type: 'success',
        title: 'Campaign Updated',
        message: 'Fundraising campaign amended successfully.',
      });
      setEditFundraiserModalOpen(false);
      setEditingFundraiser(null);
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update campaign',
      });
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleAssignHeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFndCampaign || !selectedFndHeadUserId) return;
    setSubmittingHead(true);
    try {
      await api.post(`/fundraising/${selectedFndCampaign.id}/assign-head`, {
        headUserId: selectedFndHeadUserId,
      });
      addToast({
        type: 'success',
        title: 'Team Head Appointed',
        message: 'Assigned as Event Head for this fundraising campaign.',
      });
      setAssignFndHeadModalOpen(false);
      setSelectedFndCampaign(null);
      onRefresh();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Appointment Failed',
        message: err.response?.data?.message || 'Could not assign team head',
      });
    } finally {
      setSubmittingHead(false);
    }
  };

  const handleAssignVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFndCampaignForVols || !fndVolunteerUserId) return;
    setSubmittingVolunteer(true);
    try {
      await api.post(`/fundraising/${selectedFndCampaignForVols.id}/assign-volunteer`, {
        userId: fndVolunteerUserId,
        roleTitle: fndVolunteerRoleTitle.trim() || 'Fundraising Crew',
      });
      addToast({
        type: 'success',
        title: 'Volunteer Appointed',
        message: 'Member enlisted into operational crew.',
      });
      setFndVolunteerUserId('');
      onRefresh();
      // Refetch specific campaign if needed
      const res = await api.get('/fundraising');
      const refreshed = (res.data?.data || []).find((c: any) => c.id === selectedFndCampaignForVols.id);
      if (refreshed) setSelectedFndCampaignForVols(refreshed);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        message: err.response?.data?.message || 'Could not assign volunteer',
      });
    } finally {
      setSubmittingVolunteer(false);
    }
  };

  const handleRemoveVolunteer = async (campaignId: string, userId: string) => {
    if (!window.confirm('Remove this member from the fundraising operational crew?')) return;
    try {
      await api.delete(`/fundraising/${campaignId}/volunteers/${userId}`);
      addToast({
        type: 'success',
        title: 'Volunteer Removed',
        message: 'Crew roster updated.',
      });
      onRefresh();
      const res = await api.get('/fundraising');
      const refreshed = (res.data?.data || []).find((c: any) => c.id === campaignId);
      if (refreshed) setSelectedFndCampaignForVols(refreshed);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Removal Failed',
        message: err.response?.data?.message || 'Could not remove member',
      });
    }
  };

  // Aggregated metrics with numeric coercion
  const metrics = useMemo(() => {
    const totalTarget = fundraisingList.reduce((acc: number, c: any) => acc + (Number(c.targetAmount) || 0), 0);
    const totalCollected = fundraisingList.reduce(
      (acc: number, c: any) => acc + (Number(c.collectedAmount ?? c.currentAmount) || 0),
      0
    );
    const activeCount = fundraisingList.filter((c: any) => c.status === 'ACTIVE').length;
    const completedCount = fundraisingList.filter((c: any) => c.status === 'COMPLETED').length;
    const cancelledCount = fundraisingList.filter((c: any) => c.status === 'CANCELLED').length;
    const totalVolunteers = fundraisingList.reduce((acc: number, c: any) => acc + (c.volunteers?.length || 0), 0);
    const overallPercent = totalTarget > 0 ? Math.min(100, Math.round((totalCollected / totalTarget) * 100)) : 0;

    return {
      totalTarget,
      totalCollected,
      activeCount,
      completedCount,
      cancelledCount,
      totalVolunteers,
      overallPercent,
    };
  }, [fundraisingList]);

  // Filtered list based on search and status tabs
  const filteredFundraising = useMemo(() => {
    return fundraisingList.filter((c: any) => {
      if (fundraisingStatusFilter !== 'ALL' && c.status !== fundraisingStatusFilter) return false;
      if (fundraisingSearch.trim()) {
        const q = fundraisingSearch.toLowerCase();
        const titleMatch = (c.title || '').toLowerCase().includes(q);
        const descMatch = (c.description || '').toLowerCase().includes(q);
        const headMatch = (c.headUser?.name || c.headUser?.email || '').toLowerCase().includes(q);
        const crewMatch = (c.volunteers || []).some((v: any) =>
          (v.user?.name || v.user?.email || v.roleTitle || '').toLowerCase().includes(q)
        );
        return titleMatch || descMatch || headMatch || crewMatch;
      }
      return true;
    });
  }, [fundraisingList, fundraisingStatusFilter, fundraisingSearch]);

  return (
    <div className="space-y-6">
      {/* Header & Main Actions */}
      <div className="p-6 rounded-2xl bg-white border border-black space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#ffc60a]/20 border border-black flex items-center justify-center">
                <HeartHandshake className="w-4 h-4 text-black" />
              </div>
              <h3 className="text-base font-bold text-black tracking-tight">
                Fundraising Campaigns &amp; Cause Management
              </h3>
            </div>
            <p className="text-xs text-[#555555] mt-1">
              Launch targeted drives, appoint dedicated campaign heads, assign volunteer crews, and audit collections.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={isFetching}
              className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {isPresident && (
              <button
                onClick={handleOpenCreate}
                className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                + Create Campaign
              </button>
            )}
          </div>
        </div>

        {/* Metric Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 text-emerald-800" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-[#555555] uppercase tracking-wider">Total Raised</div>
              <div className="text-sm sm:text-base font-bold font-mono text-emerald-700 truncate">
                ₹{metrics.totalCollected.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-100 border border-blue-300 flex items-center justify-center shrink-0">
              <Target className="w-4 h-4 text-blue-800" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-[#555555] uppercase tracking-wider">Target Goal</div>
              <div className="text-sm sm:text-base font-bold font-mono text-black truncate">
                ₹{metrics.totalTarget.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-4 h-4 text-amber-800" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-[#555555] uppercase tracking-wider">Active Campaigns</div>
              <div className="text-sm sm:text-base font-bold font-mono text-black truncate">
                {metrics.activeCount}
                <span className="text-[11px] font-normal text-[#555555] ml-1">of {fundraisingList.length}</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-100 border border-purple-300 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 text-purple-800" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-[#555555] uppercase tracking-wider">Mobilized Crew</div>
              <div className="text-sm sm:text-base font-bold font-mono text-black truncate">
                {metrics.totalVolunteers}
                <span className="text-[11px] font-normal text-[#555555] ml-1">volunteers</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-black/10">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ALL', label: 'All Campaigns', count: fundraisingList.length },
              { id: 'ACTIVE', label: 'Active', count: metrics.activeCount },
              { id: 'COMPLETED', label: 'Completed', count: metrics.completedCount },
              { id: 'CANCELLED', label: 'Cancelled', count: metrics.cancelledCount },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFundraisingStatusFilter(f.id as any)}
                className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
                  fundraisingStatusFilter === f.id
                    ? 'bg-black text-white border-black shadow-2xs'
                    : 'bg-white text-black border-black/20 hover:border-black'
                }`}
              >
                {f.label}
                <span className={`ml-1.5 text-[10px] font-mono ${fundraisingStatusFilter === f.id ? 'opacity-90' : 'text-[#666666]'}`}>
                  ({f.count})
                </span>
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
            <input
              type="text"
              placeholder="Search campaign, head, crew..."
              value={fundraisingSearch}
              onChange={(e) => setFundraisingSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full border border-black/20 focus:border-black focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Campaigns Table Container */}
      <div className="bg-white rounded-2xl border border-black overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-black text-black font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Campaign &amp; Timeline</th>
                <th className="px-5 py-3.5">Progress / Target</th>
                <th className="px-5 py-3.5">Appointed Team Head</th>
                <th className="px-5 py-3.5">Assigned Crew</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#555555] text-xs">
                    Loading fundraising campaigns...
                  </td>
                </tr>
              ) : filteredFundraising.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-[#555555] text-xs">
                    <div className="max-w-xs mx-auto space-y-2">
                      <HeartHandshake className="w-8 h-8 text-black/30 mx-auto" />
                      <p className="font-semibold text-black">No fundraising campaigns match your criteria.</p>
                      <p className="text-[11px] text-[#777777]">
                        Try resetting filters or launch a new fundraising cause with the button above.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredFundraising.map((c: any) => {
                  const target = Number(c.targetAmount) || 0;
                  const collected = Number(c.collectedAmount ?? c.currentAmount) || 0;
                  const percent = target > 0 ? Math.min(100, Math.round((collected / target) * 100)) : 0;
                  const volunteers = c.volunteers || [];

                  const statusBadges: Record<string, { bg: string; text: string; label: string }> = {
                    ACTIVE: { bg: 'bg-[#74ad00]/20 border-black', text: 'text-black', label: 'Active Drive' },
                    COMPLETED: { bg: 'bg-emerald-100 border-emerald-400', text: 'text-emerald-900', label: 'Goal Reached' },
                    CANCELLED: { bg: 'bg-slate-100 border-slate-300', text: 'text-slate-600', label: 'Cancelled' },
                  };

                  const badge = statusBadges[c.status] || {
                    bg: 'bg-slate-100 border-black/20',
                    text: 'text-black',
                    label: c.status,
                  };

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* 1. Campaign & Timeline */}
                      <td className="px-5 py-4 align-top max-w-[280px]">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-black text-xs">{c.title}</span>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${badge.bg} ${badge.text} uppercase tracking-wider`}
                            >
                              {badge.label}
                            </span>
                          </div>
                          {c.description && (
                            <p className="text-[11px] text-[#555555] line-clamp-2 leading-relaxed">
                              {c.description}
                            </p>
                          )}
                          <div className="flex items-center gap-2 text-[10px] text-[#777777] font-mono pt-1">
                            <Calendar className="w-3 h-3 text-black/60 shrink-0" />
                            <span>
                              {c.startDate ? new Date(c.startDate).toLocaleDateString('en-IN') : 'No start date'}
                              {c.endDate ? ` → ${new Date(c.endDate).toLocaleDateString('en-IN')}` : ' (Ongoing)'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* 2. Progress / Target */}
                      <td className="px-5 py-4 align-top min-w-[200px]">
                        <div className="space-y-1.5">
                          <div className="flex items-baseline justify-between font-mono">
                            <span className="text-xs font-bold text-black">
                              ₹{collected.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] text-[#777777]">
                              of ₹{target.toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-black/10">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                percent >= 100
                                  ? 'bg-[#74ad00]'
                                  : percent >= 70
                                  ? 'bg-amber-400'
                                  : 'bg-[#6ca2fc]'
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>

                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-mono font-bold text-black">{percent}% funded</span>
                            <span className="text-[#666666]">
                              {target > collected ? `₹${(target - collected).toLocaleString('en-IN')} left` : 'Target Met'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* 3. Appointed Team Head */}
                      <td className="px-5 py-4 align-top">
                        {c.headUser ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 font-bold text-black text-xs">
                              <span className="w-2 h-2 rounded-full bg-[#74ad00] shrink-0" />
                              <span className="truncate">{c.headUser.name || c.headUser.email}</span>
                            </div>
                            <div className="text-[10px] text-[#555555] font-mono pl-3.5 truncate">
                              {c.headUser.email}
                            </div>
                            {c.headUser.phone && (
                              <div className="text-[10px] text-[#777777] font-mono pl-3.5 flex items-center gap-1">
                                <Phone className="w-2.5 h-2.5 text-black shrink-0" />
                                <span>{c.headUser.phone}</span>
                              </div>
                            )}
                            {isPresident && (
                              <div className="pl-3.5 pt-0.5">
                                <button
                                  onClick={() => handleOpenAssignHead(c)}
                                  className="text-[10px] font-bold text-blue-600 hover:text-blue-800 underline underline-offset-2 transition-colors"
                                >
                                  Reassign Head
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="p-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 space-y-1.5">
                            <span className="text-[11px] text-[#777777] italic block">No Head Appointed</span>
                            {isPresident && (
                              <button
                                onClick={() => handleOpenAssignHead(c)}
                                className="px-2.5 py-1 rounded-full text-[10px] font-bold border border-black bg-white hover:bg-black hover:text-white transition-all shadow-xs"
                              >
                                + Appoint Head
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      {/* 4. Assigned Crew */}
                      <td className="px-5 py-4 align-top">
                        <div className="space-y-1.5">
                          {volunteers.length > 0 ? (
                            <>
                              <div className="flex flex-wrap gap-1 max-w-[220px]">
                                {volunteers.slice(0, 2).map((vol: any) => (
                                  <span
                                    key={vol.userId}
                                    className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-[10px] font-semibold text-black inline-flex items-center gap-1 max-w-[200px] truncate"
                                    title={`${vol.user?.name || vol.user?.email} (${vol.roleTitle})`}
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                                    <span className="truncate">{vol.user?.name?.split(' ')[0] || 'Volunteer'}</span>
                                    <span className="text-[9px] text-[#666666] font-normal truncate">({vol.roleTitle})</span>
                                  </span>
                                ))}
                                {volunteers.length > 2 && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-200/80 text-slate-700">
                                    +{volunteers.length - 2} more
                                  </span>
                                )}
                              </div>
                              {isPresident && (
                                <div className="pt-0.5">
                                  <button
                                    onClick={() => handleOpenManageCrew(c)}
                                    className="px-2.5 py-1 rounded-full border border-black/30 hover:border-black bg-white hover:bg-black hover:text-white text-[10px] font-bold transition-all flex items-center gap-1 shadow-xs"
                                  >
                                    <Users className="w-3 h-3" />
                                    Manage Crew ({volunteers.length})
                                  </button>
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="p-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 space-y-1.5">
                              <span className="text-[11px] text-[#777777] italic block">0 Crew Members</span>
                              {isPresident && (
                                <button
                                  onClick={() => handleOpenManageCrew(c)}
                                  className="px-2.5 py-1 rounded-full border border-dashed border-black/40 hover:border-black bg-white hover:bg-black hover:text-white text-[10px] font-semibold transition-all flex items-center gap-1"
                                >
                                  <UserPlus className="w-3 h-3" />
                                  + Assign Crew
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* 5. Actions */}
                      <td className="px-5 py-4 align-top text-right whitespace-nowrap">
                        {isPresident && (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEdit(c)}
                              title="Edit Campaign Details"
                              className="p-1.5 rounded-lg border border-black/20 hover:bg-black hover:text-white text-black transition-all bg-white shadow-xs"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenAssignHead(c)}
                              title="Appoint / Reassign Team Head"
                              className="p-1.5 rounded-lg border border-black/20 hover:bg-[#6ca2fc] hover:text-black text-black transition-all bg-white shadow-xs"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenManageCrew(c)}
                              title="Assign Crew Members"
                              className="p-1.5 rounded-lg border border-black/20 hover:bg-[#74ad00] hover:text-black text-black transition-all bg-white shadow-xs"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                            </button>
                            {c.status !== 'CANCELLED' && (
                              <button
                                onClick={() => handleCancelFundraiser(c.id)}
                                title="Cancel Campaign"
                                className="p-1.5 rounded-lg border border-[#ffc60a] hover:bg-[#ffc60a] text-black transition-all bg-[#ffc60a]/10 shadow-xs"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteFundraiser(c.id)}
                              title="Delete / Archive Campaign"
                              className="p-1.5 rounded-lg border border-red-300 hover:bg-red-500 hover:text-white text-red-600 transition-all bg-red-50/50 shadow-xs"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Summary Bar */}
        {fundraisingList.length > 0 && (
          <div className="px-5 py-3 bg-slate-50 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#666666] font-mono gap-1">
            <div>
              Showing {filteredFundraising.length} of {fundraisingList.length} campaigns
            </div>
            <div>
              Active: {metrics.activeCount} · Completed: {metrics.completedCount} · Cancelled: {metrics.cancelledCount}
            </div>
          </div>
        )}
      </div>

      {/* ================= MODAL: CREATE FUNDRAISING CAMPAIGN ================= */}
      {createFundraiserOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-modal">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-black" />
                Launch Fundraising Campaign
              </h3>
              <button
                onClick={() => setCreateFundraiserOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFundraiserSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-black mb-1">Campaign Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Annual Campus Tech Fest Drive, Charity Marathon"
                  value={fundraiserTitle}
                  onChange={(e) => setFundraiserTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-black mb-1">Description / Purpose *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe the cause, budget utilization plan, and community goals..."
                  value={fundraiserDescription}
                  onChange={(e) => setFundraiserDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-black mb-1">Target Collection (₹) *</label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    placeholder="50000"
                    value={fundraiserTarget}
                    onChange={(e) => setFundraiserTarget(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-black mb-1">Appoint Campaign Head</label>
                  <select
                    value={fundraiserHeadUserId}
                    onChange={(e) => setFundraiserHeadUserId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                  >
                    <option value="">No head assigned initially</option>
                    {usersList.map((u: any) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-black mb-1">Start Date</label>
                  <input
                    type="date"
                    value={fundraiserStartDate}
                    onChange={(e) => setFundraiserStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-black mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={fundraiserEndDate}
                    onChange={(e) => setFundraiserEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setCreateFundraiserOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingCreate}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all disabled:opacity-50"
                >
                  {submittingCreate ? 'Launching...' : 'Launch Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT FUNDRAISING CAMPAIGN ================= */}
      {editFundraiserModalOpen && editingFundraiser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-modal">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-black" />
                Edit Campaign Details
              </h3>
              <button
                onClick={() => setEditFundraiserModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditFundraiserSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-black mb-1">Campaign Title *</label>
                <input
                  type="text"
                  required
                  value={editFundraiserTitle}
                  onChange={(e) => setEditFundraiserTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-black mb-1">Description / Purpose *</label>
                <textarea
                  required
                  rows={3}
                  value={editFundraiserDescription}
                  onChange={(e) => setEditFundraiserDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-black mb-1">Target Collection (₹) *</label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    value={editFundraiserTarget}
                    onChange={(e) => setEditFundraiserTarget(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-black mb-1">Status</label>
                  <select
                    value={editFundraiserStatus}
                    onChange={(e: any) => setEditFundraiserStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-black mb-1">Start Date</label>
                  <input
                    type="date"
                    value={editFundraiserStartDate}
                    onChange={(e) => setEditFundraiserStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-black mb-1">End Date</label>
                  <input
                    type="date"
                    value={editFundraiserEndDate}
                    onChange={(e) => setEditFundraiserEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setEditFundraiserModalOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEdit}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all disabled:opacity-50"
                >
                  {submittingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: APPOINT TEAM HEAD ================= */}
      {assignFndHeadModalOpen && selectedFndCampaign && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl w-full max-w-md p-6 space-y-4 shadow-modal">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-black" />
                Appoint Campaign Head
              </h3>
              <button
                onClick={() => setAssignFndHeadModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssignHeadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-black mb-1">Target Campaign</label>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-black font-semibold text-black">
                  {selectedFndCampaign.title}
                </div>
              </div>

              <div>
                <label className="block font-bold text-black mb-1">Select User to Appoint *</label>
                <select
                  required
                  value={selectedFndHeadUserId}
                  onChange={(e) => setSelectedFndHeadUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                >
                  <option value="">Choose User</option>
                  {usersList.map((u: any) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email}) — [{u.primaryRole || u.role}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-black text-[11px] text-[#555555]">
                Appointing an Event Head for this campaign grants them full delegation privileges over volunteer teams and collection tracking.
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setAssignFndHeadModalOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingHead}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all disabled:opacity-50"
                >
                  {submittingHead ? 'Confirming...' : 'Confirm Mandate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: MANAGE CREW / VOLUNTEERS ================= */}
      {manageFndVolunteersModalOpen && selectedFndCampaignForVols && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-modal my-8">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Users className="w-5 h-5 text-black" />
                Manage Fundraising Crew
              </h3>
              <button
                onClick={() => setManageFndVolunteersModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-black mb-1">Campaign</label>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-black font-semibold text-black">
                  {selectedFndCampaignForVols.title}
                </div>
              </div>

              {/* Currently Assigned Volunteers */}
              <div>
                <label className="block font-bold text-black mb-1.5">
                  Currently Enlisted Crew ({selectedFndCampaignForVols.volunteers?.length || 0})
                </label>
                <div className="max-h-44 overflow-y-auto space-y-1.5 border border-black/20 rounded-xl p-2 bg-slate-50">
                  {(selectedFndCampaignForVols.volunteers || []).length === 0 ? (
                    <p className="text-[11px] text-[#777777] italic text-center py-4">
                      No volunteers assigned yet. Use the form below to enlist team members.
                    </p>
                  ) : (
                    selectedFndCampaignForVols.volunteers.map((vol: any) => (
                      <div
                        key={vol.userId}
                        className="flex items-center justify-between p-2 rounded-lg bg-white border border-black/10 gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-black block truncate">{vol.user?.name || vol.user?.email}</span>
                          <span className="text-[10px] text-[#555555] font-mono">{vol.roleTitle}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveVolunteer(selectedFndCampaignForVols.id, vol.userId)}
                          className="px-2 py-0.5 rounded text-[10px] font-semibold text-red-600 hover:bg-red-50 border border-red-200 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Form to Assign New Member */}
              <form onSubmit={handleAssignVolunteerSubmit} className="pt-2 border-t border-black space-y-3">
                <h4 className="font-bold text-black text-xs flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" /> Enlist Member into Crew
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-black mb-1">Select User *</label>
                    <select
                      required
                      value={fndVolunteerUserId}
                      onChange={(e) => setFndVolunteerUserId(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-black focus:outline-none"
                    >
                      <option value="">Choose User</option>
                      {usersList.map((u: any) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-black mb-1">Role Title / Designation</label>
                    <input
                      type="text"
                      value={fndVolunteerRoleTitle}
                      onChange={(e) => setFndVolunteerRoleTitle(e.target.value)}
                      placeholder="e.g. Outreach Lead, Corporate Liaison"
                      className="w-full px-3 py-1.5 rounded-lg border border-black focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={submittingVolunteer}
                    className="py-1.5 px-4 rounded-full bg-black text-white hover:bg-[#74ad00] hover:text-black border border-black font-bold transition-all disabled:opacity-50"
                  >
                    {submittingVolunteer ? 'Enlisting...' : '+ Enlist Volunteer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

FundraisingManagementTab.displayName = 'FundraisingManagementTab';

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  ShieldCheck,
  LayoutDashboard,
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
  Info,
  PlusCircle,
  Building2,
  Wallet,
  Lock,
  History,
  X,
  HeartHandshake,
  Calendar,
  Megaphone,
  ShoppingBag,
  Send,
  Mail,
  Tag,
  Edit2,
  Trash2,
  Upload,
  Loader2,
  Printer,
  UserPlus,
  UserMinus,
  Package,
  PackageCheck,
  Truck,
  Clock,
  Filter,
  Phone,
  Target,
  TrendingUp
} from 'lucide-react';

import { ImageUpload } from '../../components/common/ImageUpload';

export const ExecutiveDashboard: React.FC = () => {
  const { user, activeRole } = useAuthStore();
  const { addToast, activeTab, setActiveTab, setExecutiveCounts } = useUIStore();

  const isPresident = (user?.role || (user as any)?.primaryRole || activeRole) === 'PRESIDENT';
  const isTreasurer =
    (user?.role || (user as any)?.primaryRole || activeRole) === 'TREASURER' ||
    (user?.roles || []).includes('TREASURER');


  // Stats
  const [stats, setStats] = useState({
    treasuryBalance: 0,
    totalExpenses: 0,
    totalRevenue: 0,
    pendingVerifications: 0,
    pendingReimbursements: 0,
    isDeficit: false,
    deficitAlert: null as string | null,
  });

  // Data collections
  const [verifications, setVerifications] = useState<any[]>([]);
  const [expenseClaims, setExpenseClaims] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [roleHistory, setRoleHistory] = useState<any[]>([]);
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [budgetsList, setBudgetsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');

  // Rejection modal
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectingType, setRejectingType] = useState<'student' | 'volunteer'>('student');
  const [rejectionReason, setRejectionReason] = useState('Blurry ID Card photo');

  // Volunteer Verification Queue
  const [volunteerApps, setVolunteerApps] = useState<any[]>([]);
  const [verificationSubTab, setVerificationSubTab] = useState<'students' | 'volunteers'>('students');

  // Role Assignment Modal
  const [assignRoleUser, setAssignRoleUser] = useState<any | null>(null);
  const [newRole, setNewRole] = useState<'PRESIDENT' | 'TREASURER' | 'EVENT_HEAD' | 'MEMBER' | 'VOLUNTEER' | 'BUYER_VISITOR'>('EVENT_HEAD');
  const [assignmentReason, setAssignmentReason] = useState('Council mandate approved');

  // Reset Password Modal
  const [resetPasswordUser, setResetPasswordUser] = useState<any | null>(null);
  const [newPassword, setNewPassword] = useState('Password@123');

  // Financial Modals
  const [manualIncomeOpen, setManualIncomeOpen] = useState(false);
  const [manualAmount, setManualAmount] = useState('');
  const [manualDescription, setManualDescription] = useState('Campus internal selling collection');
  const [manualType, setManualType] = useState('INTERNAL_SALE');

  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [sponsorEventId, setSponsorEventId] = useState('');
  const [sponsorName, setSponsorName] = useState('');
  const [sponsorAmount, setSponsorAmount] = useState('');
  const [sponsorNotes, setSponsorNotes] = useState('Title sponsor partnership agreement');

  const [budgetOpen, setBudgetOpen] = useState(false);
  const [budgetTitle, setBudgetTitle] = useState('Q4 Event Operations Allocation');
  const [budgetFiscalYear, setBudgetFiscalYear] = useState('2025-26');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [budgetEventId, setBudgetEventId] = useState('');

  // Treasury Sub-tabs & Lists
  const [treasurySubTab, setTreasurySubTab] = useState<'claims' | 'budgets' | 'sponsors' | 'manual_income'>('claims');
  const [sponsorsList, setSponsorsList] = useState<any[]>([]);
  const [manualIncomesList, setManualIncomesList] = useState<any[]>([]);
  const [viewReceiptSponsor, setViewReceiptSponsor] = useState<any | null>(null);

  // Edit Budget Modal
  const [editBudgetModalOpen, setEditBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any | null>(null);
  const [editBudgetTitle, setEditBudgetTitle] = useState('');
  const [editBudgetFiscalYear, setEditBudgetFiscalYear] = useState('2025-26');
  const [editBudgetAmount, setEditBudgetAmount] = useState('');
  const [editBudgetEventId, setEditBudgetEventId] = useState('');


  // Event Creation & Head Assignment
  const [createEventOpen, setCreateEventOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventLocation, setEventLocation] = useState('Campus Auditorium');
  const [eventStartDate, setEventStartDate] = useState('');
  const [eventEndDate, setEventEndDate] = useState('');
  const [eventTicketPrice, setEventTicketPrice] = useState('0');
  const [eventCapacity, setEventCapacity] = useState('150');
  const [eventAccessType, setEventAccessType] = useState<'OPEN_TO_ALL' | 'MEMBERS_ONLY'>('OPEN_TO_ALL');
  const [eventMaxVolunteers, setEventMaxVolunteers] = useState('10');
  const [eventHeadUserId, setEventHeadUserId] = useState('');
  const [eventImageUrl, setEventImageUrl] = useState('');

  const [assignHeadOpen, setAssignHeadOpen] = useState(false);
  const [headEventId, setHeadEventId] = useState('');
  const [headTargetUserId, setHeadTargetUserId] = useState('');

  // Fundraising State & Lists
  const [fundraisingList, setFundraisingList] = useState<any[]>([]);
  const [fundraisingSearch, setFundraisingSearch] = useState('');
  const [fundraisingStatusFilter, setFundraisingStatusFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [createFundraiserOpen, setCreateFundraiserOpen] = useState(false);
  const [fundraiserTitle, setFundraiserTitle] = useState('');
  const [fundraiserDescription, setFundraiserDescription] = useState('');
  const [fundraiserTarget, setFundraiserTarget] = useState('50000');
  const [fundraiserStartDate, setFundraiserStartDate] = useState('');
  const [fundraiserEndDate, setFundraiserEndDate] = useState('');
  const [fundraiserHeadUserId, setFundraiserHeadUserId] = useState('');

  const [editFundraiserModalOpen, setEditFundraiserModalOpen] = useState(false);
  const [editingFundraiser, setEditingFundraiser] = useState<any | null>(null);
  const [editFundraiserTitle, setEditFundraiserTitle] = useState('');
  const [editFundraiserDescription, setEditFundraiserDescription] = useState('');
  const [editFundraiserTarget, setEditFundraiserTarget] = useState('');
  const [editFundraiserStartDate, setEditFundraiserStartDate] = useState('');
  const [editFundraiserEndDate, setEditFundraiserEndDate] = useState('');
  const [editFundraiserStatus, setEditFundraiserStatus] = useState<'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ACTIVE');

  const [assignFndHeadModalOpen, setAssignFndHeadModalOpen] = useState(false);
  const [selectedFndCampaign, setSelectedFndCampaign] = useState<any | null>(null);
  const [selectedFndHeadUserId, setSelectedFndHeadUserId] = useState('');

  const [manageFndVolunteersModalOpen, setManageFndVolunteersModalOpen] = useState(false);
  const [selectedFndCampaignForVols, setSelectedFndCampaignForVols] = useState<any | null>(null);
  const [fndVolunteerUserId, setFndVolunteerUserId] = useState('');
  const [fndVolunteerRoleTitle, setFndVolunteerRoleTitle] = useState('Fundraising Crew');

  // Announcements & Broadcasts
  const [announcementsList, setAnnouncementsList] = useState<any[]>([]);
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [announcementAudience, setAnnouncementAudience] = useState<'ALL' | 'MEMBERS_ONLY' | 'INTERNAL_LEADERSHIP' | 'EVENT_PARTICIPANTS'>('ALL');
  const [announcementEventId, setAnnouncementEventId] = useState('');
  const [announcementSendEmail, setAnnouncementSendEmail] = useState(false);

  // Merchandise Catalog
  const [merchProducts, setMerchProducts] = useState<any[]>([]);
  const [createMerchOpen, setCreateMerchOpen] = useState(false);
  const [editingMerchId, setEditingMerchId] = useState<string | null>(null);
  const [merchName, setMerchName] = useState('');
  const [merchDescription, setMerchDescription] = useState('');
  const [merchBasePrice, setMerchBasePrice] = useState('499');
  const [merchImageUrl, setMerchImageUrl] = useState('');
  const [merchImagePreview, setMerchImagePreview] = useState('');
  const [merchImageUploading, setMerchImageUploading] = useState(false);
  const [merchIsMembersOnly, setMerchIsMembersOnly] = useState(false);
  const [merchStock, setMerchStock] = useState('50');

  // Merchandise Orders & Fulfillment
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [ordersFilter, setOrdersFilter] = useState<string>('ALL');
  const [ordersSearch, setOrdersSearch] = useState<string>('');
  const [orderUpdatingId, setOrderUpdatingId] = useState<string | null>(null);

  // Rate Limiter Toggle State (President only)
  const [rateLimitEnabled, setRateLimitEnabled] = useState(true);
  const [rateLimitToggling, setRateLimitToggling] = useState(false);

  const handleToggleRateLimit = async () => {
    setRateLimitToggling(true);
    try {
      const nextState = !rateLimitEnabled;
      const res = await api.post('/roles/rate-limit/toggle', { enabled: nextState });
      const enabled = res.data?.data?.enabled ?? nextState;
      setRateLimitEnabled(enabled);
      addToast({
        type: enabled ? 'success' : 'warning',
        title: enabled ? 'Rate Limiting Activated' : 'Rate Limiting Deactivated',
        message: enabled
          ? 'System rate limiting is now active. All API and Auth request throttling is enforced.'
          : 'System rate limiting has been turned OFF by the President. All API request throttling is bypassed.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Rate Limit Toggle Failed',
        message: err.response?.data?.message || 'Could not toggle rate limiting.',
      });
    } finally {
      setRateLimitToggling(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const calls: Promise<any>[] = [
        api.get('/finance/expense-claims').catch(() => ({ data: { data: [] } })),
        api.get('/finance/overview').catch(() => ({ data: { data: {} } })),
        api.get('/finance/budgets').catch(() => ({ data: { data: [] } })),
        api.get('/events').catch(() => ({ data: { data: [] } })),
        api.get('/finance/sponsors').catch(() => ({ data: { data: [] } })),
        api.get('/finance/transactions').catch(() => ({ data: { data: { gatewayTransactions: [], manualAdjustments: [] } } })),
        api.get('/fundraising').catch(() => ({ data: { data: [] } })),
      ];

      if (isPresident) {
        calls.push(api.get('/verification/pending').catch(() => ({ data: { data: [] } })));
        calls.push(api.get('/roles/users').catch(() => ({ data: { data: [] } })));
        calls.push(api.get('/roles/history').catch(() => ({ data: { data: [] } })));
        calls.push(api.get('/verification/volunteer/list').catch(() => ({ data: { data: [] } })));
        calls.push(api.get('/content/announcements').catch(() => ({ data: { data: [] } })));
        calls.push(api.get('/merchandise/products').catch(() => ({ data: { data: [] } })));
        calls.push(api.get('/roles/rate-limit').catch(() => ({ data: { data: { enabled: true } } })));
      }

      if (isPresident || isTreasurer) {
        calls.push(api.get('/merchandise/orders').catch(() => ({ data: { data: [] } })));
      }

      const results = await Promise.all(calls);
      const expRes = results[0];
      const overviewRes = results[1]?.data?.data || {};
      const budRes = results[2]?.data?.data || [];
      const evRes = results[3]?.data?.data || [];
      const sponsorsRes = results[4]?.data?.data || [];
      const txRes = results[5]?.data?.data || {};
      const manualIncomesRes = txRes.manualAdjustments || [];
      const fundRes = results[6]?.data?.data || [];

      const verRes = isPresident && results[7] ? results[7]?.data?.data || [] : [];
      const usersRes = isPresident && results[8] ? results[8]?.data?.data || [] : [];
      const histRes = isPresident && results[9] ? results[9]?.data?.data || [] : [];
      const volRes = isPresident && results[10] ? results[10]?.data?.data || [] : [];
      const annRes = isPresident && results[11] ? results[11]?.data?.data || [] : [];
      const merchRes = isPresident && results[12] ? results[12]?.data?.data || [] : [];
      const rlRes = isPresident && results[13] ? results[13]?.data?.data : null;
      const ordResult = (isPresident || isTreasurer)
        ? (isPresident ? results[14]?.data?.data : results[7]?.data?.data) || []
        : [];

      if (rlRes && typeof rlRes.enabled === 'boolean') {
        setRateLimitEnabled(rlRes.enabled);
      }

      setExpenseClaims(expRes.data?.data || []);
      setBudgetsList(budRes);
      setEventsList(evRes);
      setSponsorsList(sponsorsRes);
      setManualIncomesList(manualIncomesRes);
      setFundraisingList(fundRes);
      if (evRes.length > 0 && !sponsorEventId) {
        setSponsorEventId(evRes[0].id);
      }
      setVerifications(verRes);
      setUsersList(usersRes);
      setRoleHistory(histRes);
      setVolunteerApps(volRes);
      setAnnouncementsList(annRes);
      setMerchProducts(merchRes);
      setOrdersList(ordResult);

      const pendingVerCount =
        verRes.filter((v: any) => !v.status || v.status === 'PENDING').length +
        volRes.filter((v: any) => !v.status || v.status === 'PENDING').length;

      setStats({
        treasuryBalance: overviewRes.availableBalance ?? 348250,
        totalExpenses: overviewRes.totalExpenses ?? 0,
        totalRevenue: overviewRes.totalRevenue ?? 348250,
        pendingVerifications: pendingVerCount,
        pendingReimbursements: overviewRes.pendingReimbursements ?? 0,
        isDeficit: !!overviewRes.isDeficit,
        deficitAlert: overviewRes.deficitAlert || null,
      });

      setExecutiveCounts({
        verifications: pendingVerCount,
        roles: usersRes.length,
        events: evRes.length,
        fundraising: fundRes.length,
        announcements: annRes.length,
        merchandise: merchRes.length,
        orders: ordResult.length,
        expenses: (expRes.data?.data || []).length,
        budgets: budRes.length,
        sponsors: sponsorsRes.length,
        manualIncome: manualIncomesRes.length,
      });
    } catch (err) {
      console.error(err);
    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {
    const treasurerAllowedTabs = ['dashboard', 'orders', 'expenses', 'budgets', 'sponsors', 'manual-income', 'reports', 'memory', 'fundraising'];
    if (!isPresident && !treasurerAllowedTabs.includes(activeTab)) {
      setActiveTab('expenses');
    }
    fetchData();
  }, [activeRole, user]);

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: string) => {
    setOrderUpdatingId(orderId);
    try {
      await api.patch(`/merchandise/orders/${orderId}/status`, { status: nextStatus });
      addToast({
        type: 'success',
        title: 'Order Status Updated',
        message: `Order status updated to ${nextStatus.replace(/_/g, ' ')}.`,
      });
      setOrdersList((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Status Update Failed',
        message: err.response?.data?.message || 'Could not update order status.',
      });
    } finally {
      setOrderUpdatingId(null);
    }
  };

  // Approve student verification
  const handleApproveVerification = async (id: string) => {
    // Optimistic UI update so the action status changes immediately
    setVerifications((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'APPROVED' } : v))
    );
    setStats((prev) => ({
      ...prev,
      pendingVerifications: Math.max(0, prev.pendingVerifications - 1),
    }));

    try {
      await api.post(`/verification/student/${id}/review`, { status: 'APPROVED' });
      addToast({
        type: 'success',
        title: 'Student ID Verified',
        message: 'Applicant approved. Member pass issued.',
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Approval Failed',
        message: err.response?.data?.message || 'Could not approve verification',
      });
      fetchData();
    }
  };

  // Approve volunteer application
  const handleApproveVolunteer = async (id: string) => {
    // Optimistic UI update so the volunteer status changes immediately
    setVolunteerApps((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'APPROVED' } : v))
    );
    setStats((prev) => ({
      ...prev,
      pendingVerifications: Math.max(0, prev.pendingVerifications - 1),
    }));

    try {
      await api.post(`/verification/volunteer/${id}/review`, { status: 'APPROVED' });
      addToast({
        type: 'success',
        title: 'Volunteer Crew Approved',
        message: 'Volunteer pass active. Appointed to operational crew.',
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Approval Failed',
        message: err.response?.data?.message || 'Could not approve volunteer',
      });
      fetchData();
    }
  };

  // Reject verification (Student or Volunteer)
  const handleRejectVerification = async () => {
    if (!rejectingId) return;
    const currentId = rejectingId;
    const currentType = rejectingType;

    // Optimistic UI update
    if (currentType === 'volunteer') {
      setVolunteerApps((prev) =>
        prev.map((v) => (v.id === currentId ? { ...v, status: 'REJECTED' } : v))
      );
    } else {
      setVerifications((prev) =>
        prev.map((v) => (v.id === currentId ? { ...v, status: 'REJECTED' } : v))
      );
    }
    setStats((prev) => ({
      ...prev,
      pendingVerifications: Math.max(0, prev.pendingVerifications - 1),
    }));
    setRejectingId(null);

    try {
      const endpoint = currentType === 'volunteer'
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
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Rejection Failed',
        message: err.response?.data?.message || 'Could not reject verification',
      });
      fetchData();
    }
  };

  // Create Event Submit
  const handleCreateEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || !eventStartDate || !eventEndDate) return;
    try {
      await api.post('/events', {
        title: eventTitle,
        description: eventDescription,
        imageUrl: eventImageUrl || undefined,
        location: eventLocation,
        startDate: new Date(eventStartDate),
        endDate: new Date(eventEndDate),
        accessType: eventAccessType,
        ticketPrice: parseFloat(eventTicketPrice) || 0,
        totalCapacity: parseInt(eventCapacity) || 100,
        maxVolunteers: parseInt(eventMaxVolunteers) || 10,
        headUserIds: eventHeadUserId ? [eventHeadUserId] : undefined,
      });
      addToast({
        type: 'success',
        title: 'Event Created Successfully',
        message: `${eventTitle} has been published to the organization agenda.`,
      });
      setCreateEventOpen(false);
      setEventTitle('');
      setEventDescription('');
      setEventImageUrl('');
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Event Creation Failed',
        message: err.response?.data?.message || 'Could not create event',
      });
    }
  };

  // Assign Event Head Submit
  const handleAssignHeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headEventId || !headTargetUserId) return;
    try {
      await api.post(`/events/${headEventId}/assign-head`, {
        targetUserId: headTargetUserId,
      });
      addToast({
        type: 'success',
        title: 'Event Head Appointed',
        message: 'Lead permissions assigned for this event.',
      });
      setAssignHeadOpen(false);
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        message: err.response?.data?.message || 'Could not assign event head',
      });
    }
  };

  // Fundraising Handlers
  const handleCreateFundraiser = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = parseFloat(fundraiserTarget);
    if (!fundraiserTitle.trim() || !parsedTarget || parsedTarget <= 0) {
      addToast({ type: 'warning', title: 'Invalid Target', message: 'Target amount must be greater than 0' });
      return;
    }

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
      setFundraiserTitle('');
      setFundraiserDescription('');
      setFundraiserTarget('50000');
      setFundraiserHeadUserId('');
      setFundraiserStartDate('');
      setFundraiserEndDate('');
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Creation Failed',
        message: err.response?.data?.message || 'Could not create fundraising campaign',
      });
    }
  };

  const openEditFundraiser = (campaign: any) => {
    setEditingFundraiser(campaign);
    setEditFundraiserTitle(campaign.title);
    setEditFundraiserDescription(campaign.description || '');
    setEditFundraiserTarget(String(campaign.targetAmount));
    setEditFundraiserStartDate(campaign.startDate ? campaign.startDate.slice(0, 10) : '');
    setEditFundraiserEndDate(campaign.endDate ? campaign.endDate.slice(0, 10) : '');
    setEditFundraiserStatus(campaign.status || 'ACTIVE');
    setEditFundraiserModalOpen(true);
  };

  const handleEditFundraiserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFundraiser) return;
    const parsedTarget = parseFloat(editFundraiserTarget);
    if (!parsedTarget || parsedTarget <= 0) return;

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
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update campaign',
      });
    }
  };

  const openAssignFndHeadModal = (campaign: any) => {
    setSelectedFndCampaign(campaign);
    setSelectedFndHeadUserId(campaign.headUserId || campaign.headUser?.id || '');
    setAssignFndHeadModalOpen(true);
  };

  const handleAssignFndHeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFndCampaign || !selectedFndHeadUserId) return;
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
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Appointment Failed',
        message: err.response?.data?.message || 'Could not assign team head',
      });
    }
  };

  const openManageFndVolunteersModal = (campaign: any) => {
    setSelectedFndCampaignForVols(campaign);
    setFndVolunteerUserId('');
    setFndVolunteerRoleTitle('Fundraising Crew');
    setManageFndVolunteersModalOpen(true);
  };

  const handleAssignFndVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFndCampaignForVols || !fndVolunteerUserId) return;
    try {
      await api.post(`/fundraising/${selectedFndCampaignForVols.id}/volunteers`, {
        userId: fndVolunteerUserId,
        roleTitle: fndVolunteerRoleTitle || 'Fundraising Crew',
      });
      addToast({
        type: 'success',
        title: 'Member / Volunteer Assigned',
        message: 'Assigned to fundraising campaign team.',
      });
      setFndVolunteerUserId('');
      fetchData();
      const updatedList = await api.get('/fundraising');
      const refreshed = (updatedList.data.data || []).find((c: any) => c.id === selectedFndCampaignForVols.id);
      if (refreshed) setSelectedFndCampaignForVols(refreshed);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        message: err.response?.data?.message || 'Could not assign member to campaign',
      });
    }
  };

  const handleRemoveFndVolunteer = async (campaignId: string, userId: string) => {
    if (!window.confirm('Remove this member/volunteer from the campaign team?')) return;
    try {
      await api.delete(`/fundraising/${campaignId}/volunteers/${userId}`);
      addToast({
        type: 'success',
        title: 'Volunteer Removed',
        message: 'Member removed from campaign team.',
      });
      fetchData();
      const updatedList = await api.get('/fundraising');
      const refreshed = (updatedList.data.data || []).find((c: any) => c.id === campaignId);
      if (refreshed) setSelectedFndCampaignForVols(refreshed);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Removal Failed',
        message: err.response?.data?.message || 'Could not remove member',
      });
    }
  };

  const handleCancelFundraiser = async (campaignId: string) => {
    const reason = window.prompt('Please enter cancellation reason for this fundraising campaign:');
    if (reason === null) return;
    try {
      await api.post(`/fundraising/${campaignId}/cancel`, { reason });
      addToast({
        type: 'info',
        title: 'Campaign Cancelled',
        message: 'Fundraising campaign marked as cancelled. Financial records preserved.',
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Cancellation Failed',
        message: err.response?.data?.message || 'Could not cancel campaign',
      });
    }
  };

  const handleDeleteFundraiser = async (campaignId: string) => {
    if (!window.confirm('Are you sure you want to archive this fundraising campaign?')) return;
    try {
      await api.delete(`/fundraising/${campaignId}`);
      addToast({
        type: 'success',
        title: 'Campaign Archived',
        message: 'Fundraising campaign moved to archived records.',
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Archive Failed',
        message: err.response?.data?.message || 'Could not archive campaign',
      });
    }
  };

  // Create Announcement Submit (with bulk email)
  const handleCreateAnnouncementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle || !announcementContent) return;
    try {
      await api.post('/content/announcements', {
        title: announcementTitle,
        content: announcementContent,
        targetAudience: announcementAudience,
        eventId: announcementEventId || undefined,
        sendBulkEmail: announcementSendEmail,
      });
      addToast({
        type: 'success',
        title: 'Announcement Published',
        message: announcementSendEmail
          ? 'Broadcast posted and dispatched via bulk SMTP email.'
          : 'Broadcast published to portal feeds.',
      });
      setAnnouncementModalOpen(false);
      setAnnouncementTitle('');
      setAnnouncementContent('');
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Announcement Failed',
        message: err.response?.data?.message || 'Could not publish announcement',
      });
    }
  };

  // Merchandise Handlers
  const handleOpenCreateMerch = () => {
    setEditingMerchId(null);
    setMerchName('');
    setMerchDescription('');
    setMerchBasePrice('499');
    setMerchStock('50');
    setMerchImageUrl('');
    setMerchImagePreview('');
    setMerchIsMembersOnly(false);
    setCreateMerchOpen(true);
  };

  const handleOpenEditMerch = (prod: any) => {
    setEditingMerchId(prod.id);
    setMerchName(prod.name || '');
    setMerchDescription(prod.description || '');
    setMerchBasePrice(String(prod.basePrice || '499'));
    setMerchStock(String(prod.variants?.[0]?.stockQuantity || '50'));
    setMerchImageUrl(prod.imageUrl || '');
    setMerchImagePreview(prod.imageUrl || '');
    setMerchIsMembersOnly(!!prod.isMembersOnly);
    setCreateMerchOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Instant local preview
    const localUrl = URL.createObjectURL(file);
    setMerchImagePreview(localUrl);
    setMerchImageUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrl = res.data?.data?.url;
      if (uploadedUrl) {
        setMerchImageUrl(uploadedUrl);
        setMerchImagePreview(uploadedUrl);
        addToast({
          type: 'success',
          title: 'Image Uploaded',
          message: 'Product image successfully attached.',
        });
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Upload Failed',
        message: err.response?.data?.message || 'Could not upload product image',
      });
    } finally {
      setMerchImageUploading(false);
    }
  };

  // Create or Update Merchandise Product Submit
  const handleSaveMerchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchName || !merchBasePrice) return;
    try {
      if (editingMerchId) {
        await api.put(`/merchandise/products/${editingMerchId}`, {
          name: merchName,
          description: merchDescription,
          imageUrl: merchImageUrl || undefined,
          basePrice: parseFloat(merchBasePrice) || 0,
          isMembersOnly: merchIsMembersOnly,
          variants: [
            { size: 'Standard / Free Size', stockQuantity: parseInt(merchStock) || 50 }
          ],
        });
        addToast({
          type: 'success',
          title: 'Product Updated',
          message: `${merchName} updated successfully in the merchandise catalog.`,
        });
      } else {
        await api.post('/merchandise/products', {
          name: merchName,
          description: merchDescription,
          imageUrl: merchImageUrl || undefined,
          basePrice: parseFloat(merchBasePrice) || 0,
          isMembersOnly: merchIsMembersOnly,
          variants: [
            { size: 'Standard / Free Size', stockQuantity: parseInt(merchStock) || 50 }
          ],
        });
        addToast({
          type: 'success',
          title: 'Merchandise Item Added',
          message: `${merchName} added to the official catalog ${merchIsMembersOnly ? '(Members Only)' : ''}.`,
        });
      }
      setCreateMerchOpen(false);
      setEditingMerchId(null);
      setMerchName('');
      setMerchDescription('');
      setMerchImageUrl('');
      setMerchImagePreview('');
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Catalog Update Failed',
        message: err.response?.data?.message || 'Could not save merchandise product',
      });
    }
  };

  const handleDeleteMerch = async (productId: string, productName: string) => {
    if (!window.confirm(`Are you sure you want to remove "${productName}" from the merchandise catalog?`)) {
      return;
    }
    try {
      await api.delete(`/merchandise/products/${productId}`);
      addToast({
        type: 'success',
        title: 'Product Removed',
        message: `${productName} was removed from the merchandise catalog.`,
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Deletion Failed',
        message: err.response?.data?.message || 'Could not delete product.',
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
        message: 'Financial ledger updated.',
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Review Failed',
        message: err.response?.data?.message || 'Dual-authorization compliance blocked action',
      });
    }
  };

  // Assign Role
  const handleAssignRoleSubmit = async (e: React.FormEvent) => {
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
        message: `Updated to ${newRole.replace('_', ' ')}. Historical records preserved.`,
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

  // Reset Password
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordUser) return;

    try {
      await api.post('/roles/reset-password', {
        targetUserId: resetPasswordUser.id,
        newPassword,
      });
      addToast({
        type: 'success',
        title: 'Password Reset',
        message: `Password updated for ${resetPasswordUser.name}.`,
      });
      setResetPasswordUser(null);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Reset Failed',
        message: err.response?.data?.message || 'Could not reset password',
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
      fetchData();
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
    if (!parsedAmount || !sponsorEventId || !sponsorName) return;

    try {
      const res = await api.post('/finance/sponsors', {
        eventId: sponsorEventId,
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
      fetchData();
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
      fetchData();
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
      fetchData();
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
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update budget',
      });
    }
  };

  // Sponsor Delete Action
  const handleDeleteSponsor = async (sponsorId: string) => {
    if (!window.confirm('Are you sure you want to delete this sponsor record and receipt?')) return;
    try {
      await api.delete(`/finance/sponsors/${sponsorId}`);
      addToast({
        type: 'success',
        title: 'Sponsor Record Deleted',
        message: 'Sponsor record removed from ledger.',
      });
      fetchData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err.response?.data?.message || 'Could not delete sponsor',
      });
    }
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.primaryRole?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredOrders = ordersList.filter((ord) => {
    const matchesFilter = ordersFilter === 'ALL' || ord.status === ordersFilter;
    const term = ordersSearch.toLowerCase().trim();
    if (!term) return matchesFilter;
    const matchesSearch =
      ord.orderNumber?.toLowerCase().includes(term) ||
      ord.user?.name?.toLowerCase().includes(term) ||
      ord.user?.email?.toLowerCase().includes(term);
    return matchesFilter && matchesSearch;
  });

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

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {isPresident && (
            <button
              type="button"
              onClick={handleToggleRateLimit}
              disabled={rateLimitToggling}
              className={`py-1.5 px-3.5 rounded-full border text-xs font-bold transition-all flex items-center gap-2 shadow-xs cursor-pointer ${
                rateLimitEnabled
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
              }`}
              title={
                rateLimitEnabled
                  ? 'Click to turn off rate limiting across all API endpoints'
                  : 'Click to turn on rate limiting across all API endpoints'
              }
            >
              {rateLimitToggling ? (
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
              ) : rateLimitEnabled ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
              )}
              <span>Rate Limiting: {rateLimitEnabled ? 'ON' : 'OFF'}</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  rateLimitEnabled ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
              />
            </button>
          )}

          <button
            onClick={fetchData}
            className="py-1.5 px-3.5 rounded-full border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-sm"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Refresh Registry
          </button>
        </div>
      </div>

      {/* Deficit Alert Warning (as per roles_permissions.md line 51) */}
      {stats.isDeficit && (
        <div className="p-4 rounded-xl bg-[#ee5782]/10 border-2 border-[#ee5782] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#ee5782] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-[#ee5782] uppercase tracking-wider">
              Treasury Deficit Warning (Expenses &gt; Revenue)
            </h4>
            <p className="text-xs text-black">
              {stats.deficitAlert || 'Club expenses currently exceed total collected revenues. The Treasurer advises organizing targeted fundraising campaigns to restore balanced reserves.'}
            </p>
          </div>
        </div>
      )}

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Treasury Balance */}
        <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
              <span>Total Available Balance</span>
              <DollarSign className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-mono font-bold text-black">
              ₹{stats.treasuryBalance.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="mt-3 text-[11px] text-[#555555] font-mono">
            Total Revenue: ₹{stats.totalRevenue.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Total Expenses */}
        <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
              <span>Approved Disbursements</span>
              <TrendingDown className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-mono font-bold text-black">
              ₹{stats.totalExpenses.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="mt-3 text-[11px] text-[#555555] font-mono">
            Pending Claims: ₹{stats.pendingReimbursements.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Pending ID Verifications */}
        <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
              <span>Pending ID Verifications</span>
              <UserCheck className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-mono font-bold text-black">
              {stats.pendingVerifications}
            </div>
          </div>
          <div className="mt-3 text-[11px] text-[#555555]">
            {isPresident ? 'Awaiting Presidential Review' : 'Managed by President'}
          </div>
        </div>

        {/* Committee & Roles count */}
        <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
              <span>Registered Accounts</span>
              <Users className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-mono font-bold text-black">
              {usersList.length > 0 ? usersList.length : '14'}
            </div>
          </div>
          <div className="mt-3 text-[11px] text-[#555555]">
            Immutable history preserved
          </div>
        </div>
      </div>

      {/* ================= TAB 0: EXECUTIVE OVERVIEW (when activeTab === 'dashboard') ================= */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-white border border-black space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/10 pb-4">
              <div>
                <h3 className="text-base font-bold text-black flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-black" />
                  {isPresident ? 'Presidential Operations Command' : 'Treasury Financial Control Center'}
                </h3>
                <p className="text-xs text-[#555555] mt-0.5">
                  {isPresident
                    ? 'Oversee university ID approvals, committee roles, and collegiate event agendas.'
                    : 'Monitor treasury cashflow, review receipt submissions, and track allocated budgets.'}
                </p>
              </div>

              {/* Quick Launch Actions */}
              <div className="flex flex-wrap gap-2">
                {isPresident ? (
                  <>
                    <button
                      onClick={() => setCreateEventOpen(true)}
                      className="py-1.5 px-3 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      + Publish Event
                    </button>
                    <button
                      onClick={() => setAnnouncementModalOpen(true)}
                      className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <Megaphone className="w-3.5 h-3.5" />
                      Broadcast
                    </button>
                    <button
                      onClick={() => setCreateMerchOpen(true)}
                      className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      + Add Merch
                    </button>
                    <button
                      onClick={() => setCreateFundraiserOpen(true)}
                      className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <HeartHandshake className="w-3.5 h-3.5" />
                      + Fundraiser Drive
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setBudgetOpen(true)}
                      className="py-1.5 px-3 rounded-full bg-black text-white hover:bg-[#74ad00] hover:text-black border border-black text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      + Allocate Budget
                    </button>
                    <button
                      onClick={() => setSponsorOpen(true)}
                      className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      + Add Sponsor
                    </button>
                    <button
                      onClick={() => setManualIncomeOpen(true)}
                      className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      + Record Income
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Quick Action Navigation Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {isPresident ? (
                <>
                  <div
                    onClick={() => setActiveTab('verifications')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-black" />
                        ID &amp; Volunteer Queue
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
                        {stats.pendingVerifications} Pending
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Review student college cards and approve volunteer crew applications.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Open Queue <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('roles')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 text-black" />
                        Committee Roles &amp; Governance
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                        {usersList.length} Accounts
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Assign executive mandates, reset passwords, and track immutable audit logs.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Manage Roster <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('events')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-black" />
                        Events &amp; Head Appointments
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                        {eventsList.length} Active
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Configure ticket capacities, member discounts, and appoint Event Heads.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Manage Events <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('fundraising')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <HeartHandshake className="w-4 h-4 text-black" />
                        Fundraising Drives &amp; Teams
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                        {fundraisingList.length} Drives
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Create fundraising initiatives, appoint Team Heads, assign member crews, and track live collections.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Manage Fundraisers <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('expenses')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <Receipt className="w-4 h-4 text-black" />
                        Treasury Ledger &amp; Claims
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#ffc60a]/30 text-black">
                        {expenseClaims.length} Filed
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Dual-authorization disbursements. President personal claim filing.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Inspect Claims <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('announcements')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <Megaphone className="w-4 h-4 text-black" />
                        Broadcasts &amp; Bulk SMTP
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                        {announcementsList.length} Bulletins
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Publish announcements and send direct bulk emails to attendees.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Draft Broadcast <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('merchandise')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-black" />
                        Merchandise Store Catalog
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                        {merchProducts.length} Products
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Manage campus apparel inventory and toggle Members-Only exclusivity.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Manage Merch <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('orders')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-black" />
                        Merchandise Orders
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                        {ordersList.length} Orders
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Process campus merchandise sales, update fulfillment status, and mark pickups.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Manage Orders <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div
                    onClick={() => setActiveTab('orders')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-black" />
                        Merchandise Orders
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                        {ordersList.length} Orders
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Review paid merchandise orders, verify treasury receipts, and track collection.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Manage Orders <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('expenses')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <Receipt className="w-4 h-4 text-black" />
                        Receipt-to-Books Claims
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#ffc60a]/30 text-black">
                        {expenseClaims.filter((c) => c.status === 'PENDING').length} Pending
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Review submitted expense receipts, check duplicate claims, authorize disbursements.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Process Claims <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('budgets')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <Wallet className="w-4 h-4 text-black" />
                        Activity Budget Limits
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                        {budgetsList.length} Budgets
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Allocate event spending caps and track actual burn against authorized limits.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Inspect Budgets <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('sponsors')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-black" />
                        Sponsor Receipts
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#74ad00]/30 text-black">
                        Receipts
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Issue numbered receipts for corporate sponsors and partnership agreements.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      View Sponsors <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('manual-income')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-black" />
                        Offline &amp; Internal Incomes
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                        Ledger
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Log bake sales, cash donations, and on-campus internal selling revenue.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      View Incomes <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('reports')}
                    className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-black" />
                        Financial Reports &amp; Audit
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                        Immutable
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Export semester income/expense statements, deficit analysis, and audit trails.
                    </p>
                    <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                      Generate Reports <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}


      {/* ================= TAB 1: VERIFICATIONS QUEUE ================= */}
      {activeTab === 'verifications' && isPresident && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black">
                Verification Review Hub
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Review submitted university credentials and approve volunteer crew applications.
              </p>
            </div>

            {/* Sub-tabs: Students vs Volunteers */}
            <div className="flex gap-2">
              <button
                onClick={() => setVerificationSubTab('students')}
                className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-all ${
                  verificationSubTab === 'students'
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-black hover:bg-slate-50'
                }`}
              >
                Student Applications ({verifications.length})
              </button>
              <button
                onClick={() => setVerificationSubTab('volunteers')}
                className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-all ${
                  verificationSubTab === 'volunteers'
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-black hover:bg-slate-50'
                }`}
              >
                Volunteer Crew ({volunteerApps.length})
              </button>
            </div>
          </div>

          {/* Subtab 1: Student Verifications */}
          {verificationSubTab === 'students' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2.5">Applicant</th>
                    <th className="px-3 py-2.5">Institution / Dept</th>
                    <th className="px-3 py-2.5">Student ID (SRN)</th>
                    <th className="px-3 py-2.5">Credential Document</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {verifications.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                        All submitted student credentials have been processed. Queue is clear!
                      </td>
                    </tr>
                  ) : (
                    verifications.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3">
                          <div className="font-bold text-black">{v.user?.name || 'Applicant'}</div>
                          <div className="text-[11px] text-[#555555]">{v.user?.email}</div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-medium text-black">{v.institution || v.collegeName || 'Skyline Campus'}</div>
                          <div className="text-[11px] text-[#555555]">{v.academicProgram || v.department || 'Undergraduate'}</div>
                        </td>
                        <td className="px-3 py-3 font-mono font-bold text-black">
                          {v.studentIdNumber || 'N/A'}
                        </td>
                        <td className="px-3 py-3">
                          <a
                            href={v.idDocumentUrl || v.idCardDocumentUrl || v.idCardUrl || '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-black hover:text-white text-black border border-black/15 text-[11px] font-semibold transition-all group shadow-2xs"
                          >
                            <FileText className="w-3.5 h-3.5 text-slate-600 group-hover:text-white transition-colors" />
                            <span>View Document</span>
                            <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-white transition-colors" />
                          </a>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              v.status === 'APPROVED'
                                ? 'bg-[#74ad00]/20 text-[#74ad00] border-[#74ad00]'
                                : v.status === 'REJECTED'
                                ? 'bg-[#ee5782]/20 text-[#ee5782] border-[#ee5782]'
                                : 'bg-[#ffc60a]/20 text-black border-black'
                            }`}
                          >
                            {v.status || 'PENDING'}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right space-x-2">
                          {(!v.status || v.status === 'PENDING') ? (
                            <>
                              <button
                                onClick={() => handleApproveVerification(v.id)}
                                className="px-3 py-1 rounded-full bg-[#74ad00] text-black border border-black hover:bg-black hover:text-white text-[11px] font-bold transition-all"
                              >
                                Approve Pass
                              </button>
                              <button
                                onClick={() => {
                                  setRejectingId(v.id);
                                  setRejectingType('student');
                                }}
                                className="px-3 py-1 rounded-full border border-[#ee5782] text-[#ee5782] hover:bg-[#ee5782] hover:text-white text-[11px] font-semibold transition-all"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#555555]">
                              {v.status === 'APPROVED' ? 'Pass Issued' : 'Application Rejected'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Subtab 2: Volunteer Applications */}
          {verificationSubTab === 'volunteers' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2.5">Candidate</th>
                    <th className="px-3 py-2.5">Institution / SRN</th>
                    <th className="px-3 py-2.5">Skills & Interests</th>
                    <th className="px-3 py-2.5">Availability</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {volunteerApps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                        No volunteer crew applications currently submitted.
                      </td>
                    </tr>
                  ) : (
                    volunteerApps.map((vol) => (
                      <tr key={vol.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3">
                          <div className="font-bold text-black">{vol.user?.name || 'Volunteer Applicant'}</div>
                          <div className="text-[11px] text-[#555555]">{vol.user?.email}</div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-medium text-black">{vol.institution || 'Skyline Campus'}</div>
                          <div className="text-[11px] font-mono text-[#555555]">{vol.studentIdNumber || 'N/A'}</div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-medium text-black">{vol.skills || 'General Support'}</div>
                          <div className="text-[11px] text-[#555555]">{vol.interests || 'Events & Staging'}</div>
                        </td>
                        <td className="px-3 py-3 text-black">
                          {vol.availability || 'Weekends & Evenings'}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              vol.status === 'APPROVED'
                                ? 'bg-[#74ad00]/20 text-[#74ad00] border-[#74ad00]'
                                : vol.status === 'REJECTED'
                                ? 'bg-[#ee5782]/20 text-[#ee5782] border-[#ee5782]'
                                : 'bg-[#ffc60a]/20 text-black border-black'
                            }`}
                          >
                            {vol.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right space-x-2">
                          {vol.status === 'PENDING' ? (
                            <>
                              <button
                                onClick={() => handleApproveVolunteer(vol.id)}
                                className="px-3 py-1 rounded-full bg-[#74ad00] text-black border border-black hover:bg-black hover:text-white text-[11px] font-bold transition-all"
                              >
                                Approve Pass
                              </button>
                              <button
                                onClick={() => {
                                  setRejectingId(vol.id);
                                  setRejectingType('volunteer');
                                }}
                                className="px-3 py-1 rounded-full border border-[#ee5782] text-[#ee5782] hover:bg-[#ee5782] hover:text-white text-[11px] font-semibold transition-all"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#555555]">
                              {vol.status === 'APPROVED' ? 'Volunteer Approved' : 'Application Rejected'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: EXPENSES, BUDGETS, SPONSORS & MANUAL INCOMES ================= */}
      {activeTab === 'expenses' && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black">
                Treasury Ledger &amp; Financial Management
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Dual-authorization disbursement workflow. Track claims, budgets, sponsors, and manual incomes.
              </p>
            </div>

            {/* Quick Action Buttons for Treasurer & President */}
            <div className="flex flex-wrap gap-2">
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
                onClick={() => setSponsorOpen(true)}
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
                  {expenseClaims.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                        No expense reimbursement claims currently filed.
                      </td>
                    </tr>
                  ) : (
                    expenseClaims.map((claim) => {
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
                    ₹{budgetsList.reduce((sum, b) => sum + Number(b.allocatedAmount || 0), 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
                  <div className="text-[11px] font-semibold text-[#555555] uppercase">Actual Spent</div>
                  <div className="text-base font-bold font-mono text-black mt-0.5">
                    ₹{budgetsList.reduce((sum, b) => sum + Number(b.spentAmount || 0), 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
                  <div className="text-[11px] font-semibold text-[#555555] uppercase">Remaining Balance</div>
                  <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                    ₹{Math.max(0, budgetsList.reduce((sum, b) => sum + (Number(b.allocatedAmount || 0) - Number(b.spentAmount || 0)), 0)).toLocaleString('en-IN')}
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
                    {budgetsList.length === 0 ? (
                      <tr>
                        <td colSpan={isTreasurer ? 7 : 6} className="py-8 text-center text-[#555555] text-xs">
                          No budgets currently allocated. Click &quot;Allocate Budget&quot; to define spending pools.
                        </td>
                      </tr>
                    ) : (
                      budgetsList.map((budget) => {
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
                    ₹{sponsorsList.reduce((sum, s) => sum + Number(s.contributionAmount || 0), 0).toLocaleString('en-IN')}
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
                    {sponsorsList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                          No corporate sponsors recorded yet. Click &quot;Add Sponsor &amp; Receipt&quot; to issue receipts.
                        </td>
                      </tr>
                    ) : (
                      sponsorsList.map((sponsor) => (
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
                    +₹{manualIncomesList.reduce((sum, m) => sum + Number(m.amount || 0), 0).toLocaleString('en-IN')}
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
                    {manualIncomesList.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                          No manual incomes or adjustments logged. Click &quot;Record Manual Income&quot; to log cash donations or internal selling.
                        </td>
                      </tr>
                    ) : (
                      manualIncomesList.map((entry) => (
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
        </div>
      )}


      {/* ================= TAB 3: EXECUTIVE ROLE MANAGEMENT & USERS ================= */}
      {activeTab === 'roles' && isPresident && (
        <div className="space-y-6">
          {/* Presidential System Security: Rate Limiting Controller */}
          <div className="p-6 rounded-2xl bg-white border border-black space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/10 pb-4">
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    rateLimitEnabled
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                      : 'bg-amber-50 text-amber-900 border-amber-300'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-black">
                      System Rate Limiting &amp; Traffic Throttling
                    </h3>
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                        rateLimitEnabled
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      {rateLimitEnabled ? 'Enabled (Active Protection)' : 'Disabled (Bypassed)'}
                    </span>
                  </div>
                  <p className="text-xs text-[#555555] mt-0.5">
                    Presidential override control. Turn off to bypass API limits during stress tests, hackathon rushes, or bulk on-boarding.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleRateLimit}
                disabled={rateLimitToggling}
                className={`py-2 px-5 rounded-full text-xs font-bold border transition-all flex items-center gap-2 shrink-0 shadow-sm cursor-pointer ${
                  rateLimitEnabled
                    ? 'bg-white hover:bg-amber-50 text-amber-900 border-amber-300'
                    : 'bg-black hover:bg-black/90 text-white border-black'
                }`}
              >
                {rateLimitToggling && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{rateLimitEnabled ? 'Turn OFF Rate Limiting' : 'Turn ON Rate Limiting'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-black/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block">
                  General API Limiter
                </span>
                <span className="text-xs font-semibold text-black mt-0.5 block">
                  300 requests per 15-minute sliding window
                </span>
                <span className="text-[11px] text-[#555555]">
                  Status: {rateLimitEnabled ? 'Enforced' : 'Bypassed'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-black/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block">
                  Auth &amp; OTP Protection
                </span>
                <span className="text-xs font-semibold text-black mt-0.5 block">
                  20 attempts per 10-minute sliding window
                </span>
                <span className="text-[11px] text-[#555555]">
                  Status: {rateLimitEnabled ? 'Enforced' : 'Bypassed'}
                </span>
              </div>
            </div>
          </div>

          {/* User Roster & Role Actions */}
          <div className="p-6 rounded-xl bg-white border border-black space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-black">
                  Member Directory &amp; Committee Governance
                </h3>
                <p className="text-xs text-[#555555] mt-0.5">
                  Upgrade or downgrade roles, manage committee assignments, or reset account passwords.
                </p>
              </div>

              {/* Search Box */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#555555] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user by name or email..."
                  className="pl-9 pr-4 py-1.5 rounded-full border border-black text-xs text-black focus:outline-none w-64"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2.5">User</th>
                    <th className="px-3 py-2.5">Current Primary Role</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Email Verified</th>
                    <th className="px-3 py-2.5 text-right">Administrative Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                        No users matching your search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3">
                          <div className="font-bold text-black">{u.name}</div>
                          <div className="text-[11px] text-[#555555]">{u.email}</div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border border-black bg-white">
                            {(u.primaryRole || u.role || 'VISITOR').replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              u.status === 'ACTIVE'
                                ? 'bg-[#74ad00]/20 text-black'
                                : 'bg-[#ffc60a]/20 text-black'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          {u.isEmailVerified ? (
                            <span className="text-emerald-700 font-bold text-[11px] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[11px]">Unverified</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAssignRoleUser(u);
                              setNewRole(u.primaryRole || 'MEMBER');
                            }}
                            className="px-3 py-1 rounded-full bg-[#6ca2fc] text-black border border-black hover:bg-black hover:text-white text-[11px] font-bold transition-all"
                          >
                            Change Role
                          </button>
                          <button
                            type="button"
                            onClick={() => setResetPasswordUser(u)}
                            className="px-3 py-1 rounded-full border border-black bg-white hover:bg-black hover:text-white text-[11px] font-bold transition-all"
                          >
                            Reset Password
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Role Change Audit Trail */}
          <div className="p-6 rounded-xl bg-white border border-black space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-black" />
              <h3 className="text-sm font-bold text-black uppercase tracking-wider">
                Role Governance Audit Trail ({roleHistory.length})
              </h3>
            </div>
            <p className="text-xs text-[#555555]">
              Immutable audit history of all promotions, downgrades, and council mandate assignments.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2.5">Date &amp; Time</th>
                    <th className="px-3 py-2.5">Target User</th>
                    <th className="px-3 py-2.5">Transition</th>
                    <th className="px-3 py-2.5">Authorized By</th>
                    <th className="px-3 py-2.5">Mandate Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {roleHistory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#555555] text-xs">
                        No role transitions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    roleHistory.map((h) => (
                      <tr key={h.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-mono text-[11px] text-[#555555]">
                          {new Date(h.createdAt).toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-2.5 font-bold text-black">
                          {h.user?.name || h.user?.email}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px]">
                          <span className="text-slate-500">{h.previousRole || 'NONE'}</span>
                          <span className="mx-1 text-black font-bold">→</span>
                          <span className="text-black font-bold">{h.newRole}</span>
                        </td>
                        <td className="px-3 py-2.5 text-[#555555]">
                          {h.changedBy?.name || 'Council President'}
                        </td>
                        <td className="px-3 py-2.5 text-black">
                          {h.reason || 'Council resolution approved'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: EVENTS & HEAD ASSIGNMENT ================= */}
      {activeTab === 'events' && isPresident && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black">
                Event Operations & Head Assignments
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Create collegiate events, set ticket pricing & capacity, and appoint Event Heads.
              </p>
            </div>
            <button
              onClick={() => setCreateEventOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              Create New Event
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Event Title & Venue</th>
                  <th className="px-3 py-2.5">Schedule</th>
                  <th className="px-3 py-2.5">Capacity & Pass</th>
                  <th className="px-3 py-2.5">Access Scope</th>
                  <th className="px-3 py-2.5">Assigned Head</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {eventsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                      No events currently created. Click "+ Create New Event" to publish one.
                    </td>
                  </tr>
                ) : (
                  eventsList.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3">
                        <div className="font-bold text-black">{ev.title}</div>
                        <div className="text-[11px] text-[#555555]">{ev.location || 'Campus Auditorium'}</div>
                      </td>
                      <td className="px-3 py-3 text-[11px] font-mono text-black">
                        <div>{new Date(ev.startDate).toLocaleDateString('en-IN')}</div>
                        <div className="text-[#555555]">{new Date(ev.startDate).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-mono font-bold text-black">
                          {ev.ticketPrice === 0 ? 'Free' : `₹${ev.ticketPrice}`}
                        </div>
                        <div className="text-[11px] text-[#555555]">
                          Cap: {ev.totalCapacity || 'Unlimited'} seats
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          ev.accessType === 'MEMBERS_ONLY'
                            ? 'bg-[#ffc60a]/20 text-black border-black'
                            : 'bg-[#6ca2fc]/20 text-black border-black'
                        }`}>
                          {ev.accessType === 'MEMBERS_ONLY' ? 'MEMBERS ONLY' : 'OPEN TO ALL'}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {ev.assignedHeads && ev.assignedHeads.length > 0 ? (
                          <div className="space-y-0.5">
                            {ev.assignedHeads.map((h: any, idx: number) => (
                              <div key={idx} className="font-bold text-black text-[11px] flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#74ad00]" />
                                {h.user?.name || h.user?.email || 'Assigned Head'}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#555555] italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          onClick={() => {
                            setHeadEventId(ev.id);
                            setAssignHeadOpen(true);
                          }}
                          className="px-3 py-1 rounded-full border border-black hover:bg-black hover:text-white text-[11px] font-bold transition-all"
                        >
                          Assign Head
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

      {/* ================= TAB 4: FUNDRAISING CAMPAIGNS & DRIVES ================= */}
      {activeTab === 'fundraising' && (() => {
        const fndTotalTarget = fundraisingList.reduce((acc, c) => acc + (Number(c.targetAmount) || 0), 0);
        const fndTotalCollected = fundraisingList.reduce((acc, c) => acc + (Number(c.collectedAmount ?? c.currentAmount) || 0), 0);
        const fndActiveCount = fundraisingList.filter((c) => c.status === 'ACTIVE').length;
        const fndCompletedCount = fundraisingList.filter((c) => c.status === 'COMPLETED').length;
        const fndCancelledCount = fundraisingList.filter((c) => c.status === 'CANCELLED').length;
        const fndTotalVolunteers = fundraisingList.reduce((acc, c) => acc + (c.volunteers?.length || 0), 0);
        const fndOverallPercent = fndTotalTarget > 0 ? Math.min(100, Math.round((fndTotalCollected / fndTotalTarget) * 100)) : 0;

        const filteredFundraising = fundraisingList.filter((c) => {
          if (fundraisingStatusFilter !== 'ALL' && c.status !== fundraisingStatusFilter) return false;
          if (fundraisingSearch.trim()) {
            const q = fundraisingSearch.toLowerCase();
            const titleMatch = (c.title || '').toLowerCase().includes(q);
            const descMatch = (c.description || '').toLowerCase().includes(q);
            const headMatch = (c.headUser?.name || c.headUser?.email || '').toLowerCase().includes(q);
            const crewMatch = (c.volunteers || []).some((v: any) =>
              (v.user?.name || v.user?.email || v.roleTitle || '').toLowerCase().includes(q)
            );
            if (!titleMatch && !descMatch && !headMatch && !crewMatch) return false;
          }
          return true;
        });

        return (
          <div className="p-6 rounded-xl bg-white border border-black space-y-6">
            {/* Header & Main Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <HeartHandshake className="w-5 h-5 text-black" />
                  <h3 className="text-base font-bold text-black">
                    Fundraising Campaigns &amp; Campus Drives
                  </h3>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
                    {fundraisingList.length} Total
                  </span>
                </div>
                <p className="text-xs text-[#555555] mt-0.5">
                  Establish capital targets, appoint Event Heads, coordinate volunteer teams, and monitor live collections.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={fetchData}
                  className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
                {isPresident && (
                  <button
                    onClick={() => setCreateFundraiserOpen(true)}
                    className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
                  >
                    <PlusCircle className="w-4 h-4" />
                    + Create Campaign
                  </button>
                )}
              </div>
            </div>

            {/* Metric Overview Cards for Fundraising (Consistent & Truncated) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-black/10 bg-slate-50 flex flex-col justify-between overflow-hidden shadow-xs">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
                    <span>Total Capital Target</span>
                    <Target className="w-4 h-4 text-slate-600" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-black truncate tracking-tight">
                    ₹{fndTotalTarget.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-[#777777] font-mono truncate">
                  Across {fundraisingList.length} initiatives
                </div>
              </div>

              <div className="p-4 rounded-xl border border-black/10 bg-slate-50 flex flex-col justify-between overflow-hidden shadow-xs">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
                    <span>Total Raised to Date</span>
                    <TrendingUp className="w-4 h-4 text-[#74ad00]" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-[#74ad00] truncate tracking-tight">
                    ₹{fndTotalCollected.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-[#777777] font-mono truncate">
                  {fndOverallPercent}% of capital goal achieved
                </div>
              </div>

              <div className="p-4 rounded-xl border border-black/10 bg-slate-50 flex flex-col justify-between overflow-hidden shadow-xs">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
                    <span>Active Campaigns</span>
                    <HeartHandshake className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-black truncate tracking-tight">
                    {fndActiveCount} <span className="text-base text-slate-400 font-normal">/ {fundraisingList.length}</span>
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-[#777777] font-mono truncate">
                  {fndCompletedCount} completed · {fndCancelledCount} cancelled
                </div>
              </div>

              <div className="p-4 rounded-xl border border-black/10 bg-slate-50 flex flex-col justify-between overflow-hidden shadow-xs">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#555555] mb-1 font-medium">
                    <span>Volunteer Crew Assigned</span>
                    <Users className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-black truncate tracking-tight">
                    {fndTotalVolunteers} <span className="text-base text-slate-400 font-normal">Members</span>
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-[#777777] font-mono truncate">
                  Engaged across campaign tasks
                </div>
              </div>
            </div>

            {/* Filter Tabs & Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'ALL', label: 'All Drives', count: fundraisingList.length },
                  { id: 'ACTIVE', label: 'Active', count: fndActiveCount },
                  { id: 'COMPLETED', label: 'Completed', count: fndCompletedCount },
                  { id: 'CANCELLED', label: 'Cancelled', count: fndCancelledCount },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFundraisingStatusFilter(f.id as any)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${
                      fundraisingStatusFilter === f.id
                        ? 'bg-black text-white border-black shadow-xs font-bold'
                        : 'bg-white text-slate-700 border-black/15 hover:border-black hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                    <span className={`ml-1.5 text-[10px] font-mono ${fundraisingStatusFilter === f.id ? 'opacity-80' : 'text-slate-500'}`}>
                      ({f.count})
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative min-w-[240px] sm:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search campaigns, heads, crew..."
                  value={fundraisingSearch}
                  onChange={(e) => setFundraisingSearch(e.target.value)}
                  className="w-full pl-8 pr-8 py-1.5 text-xs rounded-full border border-black/20 focus:border-black focus:outline-none transition-all shadow-xs"
                />
                {fundraisingSearch && (
                  <button
                    onClick={() => setFundraisingSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-black"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Campaigns Table Container */}
            <div className="border border-black/15 rounded-xl overflow-hidden bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#fafafa] border-b border-black/15 text-[#555555] font-mono uppercase text-[11px] tracking-wider">
                    <tr>
                      <th className="px-5 py-3.5 min-w-[280px] w-4/12">Campaign &amp; Timeline</th>
                      <th className="px-5 py-3.5 min-w-[220px] w-3/12">Progress / Target</th>
                      <th className="px-5 py-3.5 min-w-[220px] w-2/12">Appointed Team Head</th>
                      <th className="px-5 py-3.5 min-w-[220px] w-2/12">Assigned Crew</th>
                      <th className="px-5 py-3.5 min-w-[130px] w-1/12 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {fundraisingList.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center">
                          <HeartHandshake className="w-10 h-10 text-black/20 mx-auto mb-2" />
                          <p className="font-bold text-black text-sm">No fundraising campaigns registered</p>
                          <p className="text-xs text-[#555555] mt-1">
                            Launch your first campus fundraising cause to begin collecting contributions.
                          </p>
                          {isPresident && (
                            <button
                              onClick={() => setCreateFundraiserOpen(true)}
                              className="mt-3 px-4 py-1.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black font-bold text-xs shadow-xs transition-all"
                            >
                              + Create Campaign
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : filteredFundraising.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center">
                          <Search className="w-8 h-8 text-black/20 mx-auto mb-2" />
                          <p className="font-bold text-black text-sm">No matching fundraising campaigns</p>
                          <p className="text-xs text-[#555555] mt-1">
                            No campaigns match "{fundraisingSearch}" under the "{fundraisingStatusFilter}" filter.
                          </p>
                          <button
                            onClick={() => {
                              setFundraisingSearch('');
                              setFundraisingStatusFilter('ALL');
                            }}
                            className="mt-3 px-3.5 py-1 rounded-full border border-black text-xs font-semibold hover:bg-black hover:text-white transition-all shadow-xs"
                          >
                            Reset Filters
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredFundraising.map((c) => {
                        const target = Number(c.targetAmount) || 0;
                        const collected = Number(c.collectedAmount ?? c.currentAmount) || 0;
                        const percent = target > 0 ? Math.min(100, Math.round((collected / target) * 100)) : 0;
                        const volunteers = c.volunteers || [];
                        const remaining = Math.max(0, target - collected);

                        return (
                          <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                            {/* 1. Campaign & Timeline */}
                            <td className="px-5 py-4 align-top">
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-black text-sm leading-tight">{c.title}</span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                                      c.status === 'ACTIVE'
                                        ? 'bg-[#74ad00]/15 text-[#74ad00] border-[#74ad00]'
                                        : c.status === 'COMPLETED'
                                        ? 'bg-blue-50 text-blue-700 border-blue-400'
                                        : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                                    }`}
                                  >
                                    {c.status}
                                  </span>
                                </div>

                                {c.description && (
                                  <p className="text-[#555555] text-xs line-clamp-2 leading-relaxed max-w-sm">
                                    {c.description}
                                  </p>
                                )}

                                <div className="flex items-center gap-1.5 text-[11px] text-[#777777] font-mono pt-1">
                                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  <span>{c.startDate ? new Date(c.startDate).toLocaleDateString('en-IN') : 'Ongoing'}</span>
                                  {c.endDate && (
                                    <>
                                      <span>→</span>
                                      <span>{new Date(c.endDate).toLocaleDateString('en-IN')}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* 2. Progress / Target */}
                            <td className="px-5 py-4 align-top">
                              <div className="space-y-2">
                                <div className="flex items-baseline justify-between gap-1 text-xs">
                                  <div>
                                    <span className="font-bold text-black font-mono text-sm">
                                      ₹{collected.toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-[#555555] font-mono text-[11px] ml-1">
                                      / ₹{target.toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                  <span
                                    className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold border ${
                                      percent >= 100
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                        : 'bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    {percent}%
                                  </span>
                                </div>

                                <div className="w-full h-2 rounded-full bg-black/10 overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                      width: `${percent}%`,
                                      backgroundColor: percent >= 100 ? '#059669' : '#74ad00',
                                    }}
                                  />
                                </div>

                                <div className="text-[10px] font-mono text-[#777777]">
                                  {percent >= 100 ? (
                                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3 inline text-emerald-600" /> Target Met!
                                    </span>
                                  ) : (
                                    <span>₹{remaining.toLocaleString('en-IN')} remaining</span>
                                  )}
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
                                        onClick={() => openAssignFndHeadModal(c)}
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
                                      onClick={() => openAssignFndHeadModal(c)}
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
                                          onClick={() => openManageFndVolunteersModal(c)}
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
                                        onClick={() => openManageFndVolunteersModal(c)}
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
                                    onClick={() => openEditFundraiser(c)}
                                    title="Edit Campaign Details"
                                    className="p-1.5 rounded-lg border border-black/20 hover:bg-black hover:text-white text-black transition-all bg-white shadow-xs"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => openAssignFndHeadModal(c)}
                                    title="Appoint / Reassign Team Head"
                                    className="p-1.5 rounded-lg border border-black/20 hover:bg-[#6ca2fc] hover:text-black text-black transition-all bg-white shadow-xs"
                                  >
                                    <UserCheck className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => openManageFndVolunteersModal(c)}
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
                    Active: {fndActiveCount} · Completed: {fndCompletedCount} · Cancelled: {fndCancelledCount}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ================= TAB 5: ANNOUNCEMENTS & BROADCASTS ================= */}
      {activeTab === 'announcements' && isPresident && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black">
                Announcements & Mass Broadcasts
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Publish club updates, internal leadership memos, and trigger bulk SMTP email dispatches.
              </p>
            </div>
            <button
              onClick={() => setAnnouncementModalOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <Megaphone className="w-4 h-4" />
              + New Broadcast / Announcement
            </button>
          </div>

          <div className="space-y-3">
            {announcementsList.length === 0 ? (
              <p className="py-8 text-center text-[#555555] text-xs">
                No announcements published yet. Click above to send your first broadcast.
              </p>
            ) : (
              announcementsList.map((ann) => (
                <div key={ann.id} className="p-4 rounded-xl bg-white border border-black space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black pb-2">
                    <div className="flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-black" />
                      <h4 className="text-xs font-bold text-black">{ann.title}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase bg-slate-100 border border-black px-2 py-0.5 rounded-full font-bold">
                        Audience: {ann.targetAudience}
                      </span>
                      <span className="text-[10px] text-[#555555] font-mono">
                        {new Date(ann.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#333333] whitespace-pre-line">{ann.content}</p>
                  <div className="text-[10px] text-[#555555] flex items-center gap-2 pt-1">
                    <span>Published by: {ann.createdBy?.name || 'Club President'}</span>
                    {ann.event && (
                      <span className="bg-[#6ca2fc]/20 border border-black/20 px-2 py-0.5 rounded-full font-medium">
                        Linked Event: {ann.event.title}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 6: MERCHANDISE CATALOG ================= */}
      {activeTab === 'merchandise' && isPresident && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black">
                Official Merchandise Catalog
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Manage products, set pricing, adjust campus inventory, and toggle Members Only exclusives.
              </p>
            </div>
            <button
              onClick={handleOpenCreateMerch}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              + Add Merchandise Product
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {merchProducts.length === 0 ? (
              <div className="col-span-full py-8 text-center text-[#555555] text-xs">
                No products in merchandise catalog. Add items using the button above.
              </div>
            ) : (
              merchProducts.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-white border border-black flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} className="w-full h-32 object-cover rounded-lg border border-black" />
                    ) : (
                      <div className="w-full h-32 rounded-lg bg-slate-50 border border-black flex items-center justify-center text-xs text-[#555555]">
                        <ShoppingBag className="w-8 h-8 text-black/30" />
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-black">{p.name}</h4>
                      <span className="font-mono font-bold text-xs text-black">₹{p.basePrice}</span>
                    </div>
                    <p className="text-[11px] text-[#555555] line-clamp-2">{p.description}</p>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-black">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        p.isMembersOnly
                          ? 'bg-[#ffc60a]/20 text-black border-black'
                          : 'bg-[#74ad00]/20 text-black border-black'
                      }`}>
                        {p.isMembersOnly ? 'Members Only' : 'Open to All'}
                      </span>
                      <span className="text-[10px] font-mono text-[#555555]">
                        {p.variants?.[0]?.stockQuantity !== undefined ? `${p.variants[0].stockQuantity} in stock` : `${p.variants?.length || 1} variants`}
                      </span>
                    </div>

                    {/* Edit & Delete Action Buttons */}
                    <div className="flex items-center gap-2 pt-1 border-t border-black/10">
                      <button
                        onClick={() => handleOpenEditMerch(p)}
                        className="flex-1 py-1 px-2.5 rounded-lg bg-black/5 hover:bg-black/10 text-black border border-black/20 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Edit2 className="w-3 h-3 text-black" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteMerch(p.id, p.name)}
                        className="py-1 px-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                        title="Delete product from catalog"
                      >
                        <Trash2 className="w-3 h-3 text-red-600" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= TAB: MERCHANDISE ORDERS PROCESSING & FULFILLMENT ================= */}
      {activeTab === 'orders' && (isPresident || isTreasurer) && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-black" />
                <h3 className="text-base font-bold text-black">
                  Merchandise Orders &amp; Fulfillment Center
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
                  {ordersList.length} Total
                </span>
              </div>
              <p className="text-xs text-[#555555] mt-0.5">
                Inspect campus merchandise purchases, manage delivery &amp; pickup queues, and update fulfillment statuses.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={fetchData}
                className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-black/10">
            {/* Status Pills */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'ALL', label: 'All Orders' },
                { id: 'PAID', label: 'Paid' },
                { id: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
                { id: 'COLLECTED', label: 'Collected / Delivered' },
                { id: 'PENDING_PAYMENT', label: 'Pending Payment' },
                { id: 'CANCELLED', label: 'Cancelled' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setOrdersFilter(f.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-full border transition-all ${
                    ordersFilter === f.id
                      ? 'bg-black text-white border-black font-bold'
                      : 'bg-white text-black border-black/20 hover:border-black'
                  }`}
                >
                  {f.label}
                  {f.id !== 'ALL' && (
                    <span className="ml-1.5 text-[10px] opacity-70">
                      ({ordersList.filter((o) => o.status === f.id).length})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
              <input
                type="text"
                placeholder="Search order #, customer, email..."
                value={ordersSearch}
                onChange={(e) => setOrdersSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full border border-black/20 focus:border-black focus:outline-none"
              />
            </div>
          </div>

          {/* Orders Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Order Ref</th>
                  <th className="px-3 py-2.5">Customer</th>
                  <th className="px-3 py-2.5">Items Purchased</th>
                  <th className="px-3 py-2.5">Amount</th>
                  <th className="px-3 py-2.5">Fulfillment Type</th>
                  <th className="px-3 py-2.5">Current Status</th>
                  <th className="px-3 py-2.5 text-right">Process &amp; Fulfill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#555555] text-xs">
                      No merchandise orders matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord: any) => {
                    const statusColors: Record<string, string> = {
                      PAID: 'bg-blue-100 text-blue-900 border-blue-300',
                      READY_FOR_PICKUP: 'bg-amber-100 text-amber-900 border-amber-300',
                      COLLECTED: 'bg-emerald-100 text-emerald-900 border-emerald-300',
                      PENDING_PAYMENT: 'bg-slate-100 text-slate-800 border-slate-300',
                      CANCELLED: 'bg-rose-100 text-rose-900 border-rose-300',
                    };

                    return (
                      <tr key={ord.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-3 py-3">
                          <span className="font-mono font-bold text-black block">{ord.orderNumber}</span>
                          <span className="text-[10px] text-[#777777] font-mono">
                            {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="font-semibold text-black block">{ord.user?.name || 'Customer'}</span>
                          <span className="text-[11px] text-[#555555] font-mono">{ord.user?.email || '—'}</span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="space-y-1 max-w-xs">
                            {(ord.items || []).map((item: any, idx: number) => (
                              <div key={idx} className="text-[11px] text-black">
                                <span className="font-medium">
                                  {item.variant?.product?.name || 'Merchandise Item'}
                                </span>
                                {item.variant?.size && (
                                  <span className="ml-1 text-[10px] font-mono px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded">
                                    Size: {item.variant.size}
                                  </span>
                                )}
                                <span className="ml-1 text-[10px] font-mono text-[#555555]">
                                  × {item.quantity}
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-mono font-bold text-black">
                          ₹{Number(ord.totalAmount).toLocaleString('en-IN')}
                          {ord.discountAmount > 0 && (
                            <span className="block text-[10px] text-emerald-700 font-sans">
                              (Saved ₹{Number(ord.discountAmount).toLocaleString('en-IN')})
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-[11px] font-medium text-black block">
                            {ord.deliveryType === 'CAMPUS_PICKUP' ? 'Campus SAC Desk Pickup' : 'Campus Delivery'}
                          </span>
                          {ord.deliveryAddress && (
                            <span className="text-[10px] text-[#555555] block truncate max-w-[140px]" title={ord.deliveryAddress}>
                              {ord.deliveryAddress}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full border ${
                              statusColors[ord.status] || 'bg-slate-100 text-black border-slate-300'
                            }`}
                          >
                            {ord.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {ord.status === 'PAID' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, 'READY_FOR_PICKUP')}
                                disabled={orderUpdatingId === ord.id}
                                className="px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-bold transition-all shadow-2xs"
                              >
                                Mark Ready
                              </button>
                            )}
                            {ord.status === 'READY_FOR_PICKUP' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, 'COLLECTED')}
                                disabled={orderUpdatingId === ord.id}
                                className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-all shadow-2xs"
                              >
                                Mark Collected
                              </button>
                            )}
                            {ord.status !== 'COLLECTED' && ord.status !== 'CANCELLED' && (
                              <button
                                onClick={() => {
                                  if (window.confirm(`Cancel order ${ord.orderNumber}?`)) {
                                    handleUpdateOrderStatus(ord.id, 'CANCELLED');
                                  }
                                }}
                                disabled={orderUpdatingId === ord.id}
                                className="px-2 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-semibold transition-all"
                              >
                                Cancel
                              </button>
                            )}
                            {ord.status === 'PENDING_PAYMENT' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, 'PAID')}
                                disabled={orderUpdatingId === ord.id}
                                className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-300 text-[11px] font-bold transition-all shadow-2xs"
                              >
                                Mark Paid
                              </button>
                            )}
                            {ord.status === 'COLLECTED' && (
                              <span className="text-[11px] text-emerald-800 font-semibold flex items-center justify-end gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Fulfilled
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 7: BUDGET ALLOCATIONS (when activeTab === 'budgets') ================= */}
      {activeTab === 'budgets' && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Wallet className="w-5 h-5 text-black" />
                Activity Budget Allocations &amp; Spending Caps
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Manage semester budget ceilings, allocate funds to specific events, and enforce spending governance.
              </p>
            </div>
            <button
              onClick={() => setBudgetOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#74ad00] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              + Allocate Activity Budget
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Allocated</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">
                ₹{budgetsList.reduce((sum, b) => sum + Number(b.allocatedAmount || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Actual Spent</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">
                ₹{budgetsList.reduce((sum, b) => sum + Number(b.spentAmount || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Remaining Balance</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                ₹{Math.max(0, budgetsList.reduce((sum, b) => sum + (Number(b.allocatedAmount || 0) - Number(b.spentAmount || 0)), 0)).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Budget Title</th>
                  <th className="px-3 py-2.5">Fiscal Year</th>
                  <th className="px-3 py-2.5">Allocated Cap (₹)</th>
                  <th className="px-3 py-2.5">Associated Event</th>
                  <th className="px-3 py-2.5">Utilization</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {budgetsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                      No budgets currently allocated. Click &quot;+ Allocate Activity Budget&quot; to establish spending caps.
                    </td>
                  </tr>
                ) : (
                  budgetsList.map((b) => {
                    const allocated = Number(b.allocatedAmount || 0);
                    const spent = Number(b.spentAmount || 0);
                    const percent = allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : 0;
                    return (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3 font-bold text-black">{b.title}</td>
                        <td className="px-3 py-3 font-mono text-[11px] text-[#555555]">{b.fiscalYear}</td>
                        <td className="px-3 py-3 font-mono font-bold text-black">
                          ₹{allocated.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-3 text-black">
                          {b.event?.title || 'General Club Operations'}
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
                        <td className="px-3 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditBudgetModal(b)}
                              className="p-1 rounded-md border border-black/15 hover:bg-black hover:text-white transition-all text-black"
                              title="Edit Budget Allocation"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBudget(b.id)}
                              className="p-1 rounded-md border border-rose-300 text-rose-600 hover:bg-rose-600 hover:text-white transition-all"
                              title="Delete Budget"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 8: SPONSOR PARTNERSHIPS (when activeTab === 'sponsors') ================= */}
      {activeTab === 'sponsors' && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Building2 className="w-5 h-5 text-black" />
                Event Sponsors &amp; Official Contribution Receipts
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Record corporate partnership funds, issue verified digital receipts, and track event sponsorships.
              </p>
            </div>
            <button
              onClick={() => setSponsorOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              + Add Sponsor &amp; Receipt
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Event Sponsors</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">{sponsorsList.length} Partners</div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Sponsorship Funds Raised</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                ₹{sponsorsList.reduce((sum, s) => sum + Number(s.contributionAmount || 0), 0).toLocaleString('en-IN')}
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
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sponsorsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                      No corporate sponsors recorded yet. Click &quot;+ Add Sponsor &amp; Receipt&quot; to issue receipts.
                    </td>
                  </tr>
                ) : (
                  sponsorsList.map((sponsor) => (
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
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewReceiptSponsor(sponsor)}
                            className="px-2.5 py-1 rounded-full bg-slate-900 text-white hover:bg-[#6ca2fc] hover:text-black text-[11px] font-bold transition-all inline-flex items-center gap-1 shadow-xs"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            View Receipt
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSponsor(sponsor.id)}
                            className="p-1 rounded-md border border-rose-300 text-rose-600 hover:bg-rose-600 hover:text-white transition-all"
                            title="Delete Sponsor"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      )}

      {/* ================= TAB 9: MANUAL INCOMES (when activeTab === 'manual-income') ================= */}
      {activeTab === 'manual-income' && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-black" />
                Manual Incomes &amp; Campus Cash Collections
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Record internal selling, campus merchandise booths, offline member dues, and charitable donations.
              </p>
            </div>
            <button
              onClick={() => setManualIncomeOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#74ad00] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              + Record Manual Income
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Manual Ledger Entries</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">{manualIncomesList.length} Transactions</div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Offline Revenue Logged</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                +₹{manualIncomesList.reduce((sum, m) => sum + Number(m.amount || 0), 0).toLocaleString('en-IN')}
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
                {manualIncomesList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                      No manual incomes or adjustments logged. Click &quot;+ Record Manual Income&quot; to log cash donations or internal selling.
                    </td>
                  </tr>
                ) : (
                  manualIncomesList.map((entry) => (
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

      {/* ================= TAB 10: FINANCIAL REPORTS (when activeTab === 'reports') ================= */}
      {activeTab === 'reports' && (
        <div className="p-6 rounded-xl bg-white border border-black space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <FileText className="w-5 h-5 text-black" />
                Immutable Semester Financial Statement &amp; Audit Trail
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Official reconciled statement of income, expenses, and historical ledger integrity.
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="py-1.5 px-3.5 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              Export / Print Statement
            </button>
          </div>

          <div className="p-4 rounded-xl border border-black bg-white space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-2">
              Semester Balance Sheet Summary (Term 2025-26)
            </h4>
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
      {assignRoleUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-md bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Change User Role</h4>
              <button onClick={() => setAssignRoleUser(null)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleAssignRoleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Target User</label>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-black font-mono font-bold text-black">
                  {assignRoleUser.name} ({assignRoleUser.email})
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Select New Role</label>
                <select
                  value={newRole}
                  onChange={(e: any) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="PRESIDENT">PRESIDENT (Club President)</option>
                  <option value="TREASURER">TREASURER (Financial Ledger &amp; Approvals)</option>
                  <option value="EVENT_HEAD">EVENT_HEAD (Agenda &amp; Volunteer Task Head)</option>
                  <option value="MEMBER">MEMBER (Active Collegiate Member)</option>
                  <option value="VOLUNTEER">VOLUNTEER (Event Operations Crew)</option>
                  <option value="BUYER_VISITOR">BUYER_VISITOR (External Visitor / Buyer)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Mandate Reason</label>
                <input
                  type="text"
                  required
                  value={assignmentReason}
                  onChange={(e) => setAssignmentReason(e.target.value)}
                  placeholder="e.g. Council resolution approved..."
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-black text-[11px] text-[#555555]">
                Historical transactions, tickets, and attendance remain permanently bound to the user ID.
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
                  className="flex-1 py-2 rounded-full bg-[#6ca2fc] text-black border border-black text-xs font-bold hover:bg-black hover:text-white transition-all"
                >
                  Confirm Mandate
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
                <div className="p-2.5 rounded-lg bg-slate-50 border border-black font-mono font-bold text-black">
                  {resetPasswordUser.name} ({resetPasswordUser.email})
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">New Password</label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-mono text-black focus:outline-none"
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
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-slate-800 transition-all"
                >
                  Update Password
                </button>
              </div>
            </form>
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
                  {eventsList.map((ev) => (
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
                  {eventsList.map((ev) => (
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
              <button onClick={() => { setEditBudgetModalOpen(false); setEditingBudget(null); }}>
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
                  {eventsList.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setEditBudgetModalOpen(false); setEditingBudget(null); }}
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
                  {viewReceiptSponsor.receiptNumber || ('SPON-' + (viewReceiptSponsor.id ? viewReceiptSponsor.id.slice(0, 8).toUpperCase() : 'VALID'))}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Date Issued:</span>
                <span className="font-bold text-black">
                  {new Date(viewReceiptSponsor.createdAt || Date.now()).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Received From:</span>
                <span className="font-bold text-black text-sm">{viewReceiptSponsor.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Designated Event:</span>
                <span className="font-bold text-black">{viewReceiptSponsor.event?.title || 'General Student Org Treasury'}</span>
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

      {/* ================= MODAL: REJECTION REASON ================= */}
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
      {/* ================= MODAL: CREATE NEW EVENT ================= */}
      {createEventOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-xl p-6 space-y-4 border border-black my-8">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black flex items-center gap-2">
                <Calendar className="w-4 h-4 text-black" />
                Publish New Event
              </h4>
              <button onClick={() => setCreateEventOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleCreateEventSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="e.g. Skyline Hackathon & Pitch Arena 2026"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  placeholder="Event agenda, keynote speaker details, and guidelines..."
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black mb-1">Venue / Location</label>
                  <input
                    type="text"
                    required
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="e.g. Auditorium Hall B"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black mb-1">Access Scope</label>
                  <select
                    value={eventAccessType}
                    onChange={(e: any) => setEventAccessType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                  >
                    <option value="OPEN_TO_ALL">OPEN TO ALL (Public)</option>
                    <option value="MEMBERS_ONLY">MEMBERS ONLY (Exclusive)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black mb-1">Start Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventStartDate}
                    onChange={(e) => setEventStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black mb-1">End Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventEndDate}
                    onChange={(e) => setEventEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-black mb-1">Ticket Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={eventTicketPrice}
                    onChange={(e) => setEventTicketPrice(e.target.value)}
                    placeholder="0 = Free"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black mb-1">Total Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={eventCapacity}
                    onChange={(e) => setEventCapacity(e.target.value)}
                    placeholder="150"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black mb-1">Max Volunteers</label>
                  <input
                    type="number"
                    min="0"
                    value={eventMaxVolunteers}
                    onChange={(e) => setEventMaxVolunteers(e.target.value)}
                    placeholder="10"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <ImageUpload
                  endpoint="/upload/event"
                  value={eventImageUrl}
                  onChange={setEventImageUrl}
                  label="Event Banner / Cover Image"
                  helperText="Upload official event poster or banner (Max 10MB)"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Assign Event Head (Optional)</label>
                <select
                  value={eventHeadUserId}
                  onChange={(e) => setEventHeadUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="">No head assigned initially</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email}) — [{u.primaryRole}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setCreateEventOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all"
                >
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ASSIGN EVENT HEAD ================= */}
      {assignHeadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-md bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-black" />
                Appoint Event Head
              </h4>
              <button onClick={() => setAssignHeadOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleAssignHeadSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Target Event</label>
                <select
                  required
                  value={headEventId}
                  onChange={(e) => setHeadEventId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="">Select Event</option>
                  {eventsList.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({new Date(ev.startDate).toLocaleDateString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Select User to Appoint</label>
                <select
                  required
                  value={headTargetUserId}
                  onChange={(e) => setHeadTargetUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="">Choose User</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email}) — [{u.primaryRole}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-black text-[11px] text-[#555555]">
                Appointing an Event Head grants agenda control, QR ticket check-in desks, and volunteer task delegation for this event.
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setAssignHeadOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#74ad00] hover:text-black transition-all"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: NEW ANNOUNCEMENT & BULK EMAIL ================= */}
      {announcementModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-xl p-6 space-y-4 border border-black my-8">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-black" />
                Draft Broadcast & Announcement
              </h4>
              <button onClick={() => setAnnouncementModalOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleCreateAnnouncementSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Broadcast Title</label>
                <input
                  type="text"
                  required
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  placeholder="e.g. Critical Schedule Shift: Keynote Hall Changed"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Broadcast Content</label>
                <textarea
                  rows={4}
                  required
                  value={announcementContent}
                  onChange={(e) => setAnnouncementContent(e.target.value)}
                  placeholder="Write the message text, instructions, and arrival guidelines..."
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Target Audience</label>
                <select
                  value={announcementAudience}
                  onChange={(e: any) => setAnnouncementAudience(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                >
                  <option value="ALL">ALL (Public Website & Community)</option>
                  <option value="MEMBERS_ONLY">MEMBERS ONLY (Collegiate Pass Holders)</option>
                  <option value="INTERNAL_LEADERSHIP">INTERNAL LEADERSHIP (President, Treasurer, Heads)</option>
                  <option value="EVENT_PARTICIPANTS">EVENT PARTICIPANTS (Specific Event Attendees)</option>
                </select>
              </div>

              {announcementAudience === 'EVENT_PARTICIPANTS' && (
                <div>
                  <label className="block font-semibold text-black mb-1">Select Event</label>
                  <select
                    value={announcementEventId}
                    onChange={(e) => setAnnouncementEventId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                  >
                    <option value="">Choose Event</option>
                    {eventsList.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="p-3 rounded-lg bg-slate-50 border border-black flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="bulkEmailCheck"
                  checked={announcementSendEmail}
                  onChange={(e) => setAnnouncementSendEmail(e.target.checked)}
                  className="mt-0.5 accent-black"
                />
                <label htmlFor="bulkEmailCheck" className="cursor-pointer">
                  <span className="font-bold text-black flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    Dispatch Bulk SMTP Email Broadcast
                  </span>
                  <span className="text-[11px] text-[#555555] block mt-0.5">
                    Directly deliver this announcement to all target recipient inboxes using configured mail server.
                  </span>
                </label>
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setAnnouncementModalOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Post Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT MERCHANDISE PRODUCT ================= */}
      {createMerchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-xl p-6 space-y-4 border border-black my-8">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-black" />
                {editingMerchId ? 'Edit Merchandise Product' : 'Add Merchandise Product'}
              </h4>
              <button onClick={() => setCreateMerchOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleSaveMerchSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={merchName}
                  onChange={(e) => setMerchName(e.target.value)}
                  placeholder="e.g. Skyline Signature Varsity Hoodie"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={merchDescription}
                  onChange={(e) => setMerchDescription(e.target.value)}
                  placeholder="Fabric specs, sizing guide, and campus pickup details..."
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black mb-1">Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={merchBasePrice}
                    onChange={(e) => setMerchBasePrice(e.target.value)}
                    placeholder="499"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={merchStock}
                    onChange={(e) => setMerchStock(e.target.value)}
                    placeholder="50"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black font-mono focus:outline-none"
                  />
                </div>
              </div>

              {/* Upload Image Section */}
              <div>
                <ImageUpload
                  endpoint="/upload"
                  value={merchImageUrl}
                  onChange={setMerchImageUrl}
                  label="Product Photo / Merch Mockup (Optional)"
                  helperText="Upload official apparel or merchandise photo (Max 10MB)"
                />
              </div>

              {/* Members Only toggle button (as per roles_permissions.md line 21) */}
              <div className="p-3 rounded-lg bg-slate-50 border border-black flex items-center justify-between">
                <div>
                  <span className="font-bold text-black block">Members Only Exclusive</span>
                  <span className="text-[11px] text-[#555555]">
                    Restricts ordering strictly to verified collegiate members.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={merchIsMembersOnly}
                  onChange={(e) => setMerchIsMembersOnly(e.target.checked)}
                  className="accent-black w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setCreateMerchOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={merchImageUploading}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all disabled:opacity-50"
                >
                  {editingMerchId ? 'Update Product' : 'Save to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Fundraising Campaign Modal */}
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

            <form onSubmit={handleCreateFundraiser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-black mb-1">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Annual Campus Tech Fest Drive, Charity Marathon"
                  value={fundraiserTitle}
                  onChange={(e) => setFundraiserTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-black mb-1">
                  Description / Purpose *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe the cause, budget utilization plan, and community goals..."
                  value={fundraiserDescription}
                  onChange={(e) => setFundraiserDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Target Collection (₹) *
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    placeholder="50000"
                    value={fundraiserTarget}
                    onChange={(e) => setFundraiserTarget(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Appoint Team Head (Optional)
                  </label>
                  <select
                    value={fundraiserHeadUserId}
                    onChange={(e) => setFundraiserHeadUserId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium bg-white focus:outline-none focus:ring-1 focus:ring-black"
                  >
                    <option value="">-- Appoint Later --</option>
                    {usersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name || u.email} ({u.primaryRole})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Drive Start Date
                  </label>
                  <input
                    type="date"
                    value={fundraiserStartDate}
                    onChange={(e) => setFundraiserStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Drive End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={fundraiserEndDate}
                    onChange={(e) => setFundraiserEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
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
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all"
                >
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Fundraising Campaign Modal */}
      {editFundraiserModalOpen && editingFundraiser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-modal">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-black" />
                Amend Fundraising Campaign
              </h3>
              <button
                onClick={() => {
                  setEditFundraiserModalOpen(false);
                  setEditingFundraiser(null);
                }}
                className="p-1 rounded-full hover:bg-slate-100 text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditFundraiserSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-black mb-1">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  value={editFundraiserTitle}
                  onChange={(e) => setEditFundraiserTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-black mb-1">
                  Description / Purpose
                </label>
                <textarea
                  rows={3}
                  value={editFundraiserDescription}
                  onChange={(e) => setEditFundraiserDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Target Collection (₹) *
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    value={editFundraiserTarget}
                    onChange={(e) => setEditFundraiserTarget(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Campaign Status
                  </label>
                  <select
                    value={editFundraiserStatus}
                    onChange={(e) => setEditFundraiserStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium bg-white focus:outline-none focus:ring-1 focus:ring-black"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={editFundraiserStartDate}
                    onChange={(e) => setEditFundraiserStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={editFundraiserEndDate}
                    onChange={(e) => setEditFundraiserEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => {
                    setEditFundraiserModalOpen(false);
                    setEditingFundraiser(null);
                  }}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Appoint Team Head Modal */}
      {assignFndHeadModalOpen && selectedFndCampaign && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl w-full max-w-md p-6 space-y-4 shadow-modal">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-black" />
                Appoint Campaign Head
              </h3>
              <button
                onClick={() => {
                  setAssignFndHeadModalOpen(false);
                  setSelectedFndCampaign(null);
                }}
                className="p-1 rounded-full hover:bg-slate-100 text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-black text-xs space-y-1">
              <div className="font-bold text-black">{selectedFndCampaign.title}</div>
              <div className="text-[#555555]">
                Target: ₹{Number(selectedFndCampaign.targetAmount || 0).toLocaleString('en-IN')}
              </div>
              {selectedFndCampaign.headUser && (
                <div className="text-[11px] text-black font-medium pt-1">
                  Current Head:{' '}
                  <span className="font-bold">
                    {selectedFndCampaign.headUser.name || selectedFndCampaign.headUser.email}
                  </span>
                </div>
              )}
            </div>

            <form onSubmit={handleAssignFndHeadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-black mb-1">
                  Select Team Head *
                </label>
                <select
                  required
                  value={selectedFndHeadUserId}
                  onChange={(e) => setSelectedFndHeadUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium bg-white focus:outline-none focus:ring-1 focus:ring-black"
                >
                  <option value="">-- Choose Member or Event Head --</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.email} ({u.primaryRole})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#555555] mt-1">
                  The appointed head will be empowered to steer fundraising drives, register collections, and coordinate volunteers.
                </p>
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => {
                    setAssignFndHeadModalOpen(false);
                    setSelectedFndCampaign(null);
                  }}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Fundraising Crew / Volunteers Modal */}
      {manageFndVolunteersModalOpen && selectedFndCampaignForVols && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-modal">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Users className="w-5 h-5 text-black" />
                Manage Campaign Crew: {selectedFndCampaignForVols.title}
              </h3>
              <button
                onClick={() => {
                  setManageFndVolunteersModalOpen(false);
                  setSelectedFndCampaignForVols(null);
                }}
                className="p-1 rounded-full hover:bg-slate-100 text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Currently Assigned Volunteers */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-black uppercase tracking-wider">
                Assigned Team Members ({selectedFndCampaignForVols.volunteers?.length || 0})
              </h4>
              <div className="max-h-48 overflow-y-auto space-y-1.5 border border-black rounded-lg p-2 bg-slate-50">
                {!selectedFndCampaignForVols.volunteers || selectedFndCampaignForVols.volunteers.length === 0 ? (
                  <p className="text-xs text-[#555555] text-center py-4 italic">
                    No volunteers or team members assigned to this campaign yet.
                  </p>
                ) : (
                  selectedFndCampaignForVols.volunteers.map((vol: any) => (
                    <div
                      key={vol.userId}
                      className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold text-black flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          {vol.user?.name || vol.user?.email}
                          <span className="px-1.5 py-0.2 rounded bg-slate-100 text-[10px] text-[#555555] font-normal">
                            {vol.roleTitle}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#555555] font-mono pl-3.5 flex items-center gap-1.5 flex-wrap">
                          <span>{vol.user?.email}</span>
                          {vol.user?.phone && (
                            <span className="flex items-center gap-1 text-[#777777]">
                              • <Phone className="w-2.5 h-2.5 inline text-black" /> {vol.user.phone}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFndVolunteer(selectedFndCampaignForVols.id, vol.userId)}
                        className="p-1 rounded hover:bg-red-50 text-red-600 hover:text-red-700 transition-colors"
                        title="Remove member from crew"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Assign New Member Section */}
            <form onSubmit={handleAssignFndVolunteerSubmit} className="space-y-3 pt-2 border-t border-black">
              <h4 className="text-xs font-bold text-black uppercase tracking-wider flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-black" />
                Assign Member / Volunteer
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Select User *
                  </label>
                  <select
                    required
                    value={fndVolunteerUserId}
                    onChange={(e) => setFndVolunteerUserId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium bg-white focus:outline-none focus:ring-1 focus:ring-black"
                  >
                    <option value="">-- Choose Member --</option>
                    {usersList
                      .filter((u) => !selectedFndCampaignForVols.volunteers?.some((v: any) => v.userId === u.id))
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name || u.email} ({u.primaryRole})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">
                    Role / Crew Duty
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Donation Desk, Campus Outreach"
                    value={fndVolunteerRoleTitle}
                    onChange={(e) => setFndVolunteerRoleTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setManageFndVolunteersModalOpen(false);
                    setSelectedFndCampaignForVols(null);
                  }}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Done / Close
                </button>
                <button
                  type="submit"
                  disabled={!fndVolunteerUserId}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all disabled:opacity-50"
                >
                  + Assign to Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

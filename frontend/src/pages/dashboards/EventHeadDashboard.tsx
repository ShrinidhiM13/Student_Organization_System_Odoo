import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  Calendar,
  Users,
  QrCode,
  CheckCircle2,
  Clock,
  Phone,
  ListTodo,
  Plus,
  Trash2,
  Edit3,
  Receipt,
  Printer,
  Megaphone,
  Send,
  FileText,
  DollarSign,
  AlertCircle,
  RotateCw,
  Search,
  Filter,
  X,
  MapPin,
  Tag,
  HeartHandshake,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  UserCheck,
  UserMinus,
  Check,
} from 'lucide-react';

export const EventHeadDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { activeTab: globalTab, setActiveTab: setGlobalTab, setEventHeadStats, addToast } = useUIStore();

  // Navigation Sub-tab synced with sidebar uiStore
  const activeTab: 'checkin' | 'details' | 'tasks' | 'fundraising' | 'announcements' | 'expenses' = useMemo(() => {
    if (globalTab === 'details') return 'details';
    if (globalTab === 'tasks') return 'tasks';
    if (globalTab === 'fundraising') return 'fundraising';
    if (globalTab === 'announcements') return 'announcements';
    if (globalTab === 'expenses') return 'expenses';
    return 'checkin';
  }, [globalTab]);

  const setActiveTab = (tab: 'checkin' | 'details' | 'tasks' | 'fundraising' | 'announcements' | 'expenses') => {
    setGlobalTab(tab);
  };

  // Core Data State
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [eventAnnouncements, setEventAnnouncements] = useState<any[]>([]);
  const [eventClaims, setEventClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter in Attendees
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [attendeeFilter, setAttendeeFilter] = useState<'ALL' | 'CHECKED_IN' | 'AWAITING'>('ALL');

  // QR / Code Validation State
  const [scanCode, setScanCode] = useState('');
  const [validatingTicket, setValidatingTicket] = useState(false);

  // Edit Event Modal State
  const [editEventModalOpen, setEditEventModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editTicketPrice, setEditTicketPrice] = useState('0');
  const [editCapacity, setEditCapacity] = useState('100');
  const [editMaxVolunteers, setEditMaxVolunteers] = useState('10');
  const [savingEvent, setSavingEvent] = useState(false);

  // Task Creation & Editing State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskCategory, setTaskCategory] = useState('Logistics');
  const [taskPriority, setTaskPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [taskAssigneeId, setTaskAssigneeId] = useState('');
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [savingTask, setSavingTask] = useState(false);

  // Assign Volunteer State
  const [volunteerModalOpen, setVolunteerModalOpen] = useState(false);
  const [assignTargetUserId, setAssignTargetUserId] = useState('');
  const [assignRoleTitle, setAssignRoleTitle] = useState('Event Organizing Crew');
  const [assigningVolunteer, setAssigningVolunteer] = useState(false);

  // Fundraising State
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [itemsPurchased, setItemsPurchased] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('450');
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'UPI' | 'CARD'>('CASH');
  const [invoicingLoading, setInvoicingLoading] = useState(false);
  const [issuedReceipt, setIssuedReceipt] = useState<any | null>(null);
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);

  // Edit Fundraising Campaign State
  const [editCampaignModalOpen, setEditCampaignModalOpen] = useState(false);
  const [editCampTitle, setEditCampTitle] = useState('');
  const [editCampDescription, setEditCampDescription] = useState('');
  const [editCampTarget, setEditCampTarget] = useState('50000');
  const [savingCampaign, setSavingCampaign] = useState(false);

  // Announcement State
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [announcementCategory, setAnnouncementCategory] = useState('ROUNDS_QUALIFIERS');
  const [sendBulkEmail, setSendBulkEmail] = useState(true);
  const [publishingAnnouncement, setPublishingAnnouncement] = useState(false);

  // Expense Claim State
  const [claimAmount, setClaimAmount] = useState('');
  const [claimCategory, setClaimCategory] = useState('SUPPLIES');
  const [claimDescription, setClaimDescription] = useState('');
  const [claimReceiptUrl, setClaimReceiptUrl] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  // Fetch initial list of events
  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      const allEvents = res.data.data || [];
      // Prioritize events where user is assigned head
      const myAssigned = allEvents.filter((e: any) =>
        e.assignedHeads?.some(
          (h: any) =>
            h.userId === user?.id ||
            h.user?.id === user?.id ||
            h.user?.email === user?.email
        )
      );
      const displayEvents = myAssigned.length > 0 ? myAssigned : allEvents;
      setEvents(displayEvents);

      if (displayEvents.length > 0) {
        const initialId = displayEvents[0].id;
        setSelectedEventId(initialId);
        await loadEventFullDetails(initialId);
      }
    } catch (err: any) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load complete event data (attendees, tasks, details, announcements, claims)
  const loadEventFullDetails = async (eventId: string) => {
    if (!eventId) return;
    try {
      const [eventRes, attRes, taskRes, annRes, claimsRes] = await Promise.all([
        api.get(`/events/${eventId}`).catch(() => ({ data: { data: null } })),
        api.get(`/events/${eventId}/participants`).catch(() => ({ data: { data: [] } })),
        api.get(`/events/${eventId}/tasks`).catch(() => ({ data: { data: [] } })),
        api.get(`/content/announcements?eventId=${eventId}`).catch(() => ({ data: { data: [] } })),
        api.get(`/finance/claims?eventId=${eventId}`).catch(() => ({ data: { data: [] } })),
      ]);

      const ev = eventRes.data?.data;
      if (ev) {
        setSelectedEvent(ev);
        setEditTitle(ev.title || '');
        setEditDescription(ev.description || '');
        setEditLocation(ev.location || '');
        setEditImageUrl(ev.imageUrl || '');
        setEditStartDate(ev.startDate ? new Date(ev.startDate).toISOString().slice(0, 16) : '');
        setEditEndDate(ev.endDate ? new Date(ev.endDate).toISOString().slice(0, 16) : '');
        setEditTicketPrice(String(ev.ticketPrice || 0));
        setEditCapacity(String(ev.totalCapacity || 100));
        setEditMaxVolunteers(String(ev.maxVolunteers || 10));
      }
      setAttendees(attRes.data?.data || []);
      setTasks(taskRes.data?.data || []);
      setEventAnnouncements(annRes.data?.data || []);
      setEventClaims(claimsRes.data?.data || []);
    } catch (err) {
      console.error('Error loading event full details:', err);
    }
  };

  // Fetch fundraising campaigns
  const fetchCampaigns = async () => {
    try {
      const res = await api.get('/fundraising');
      const allCamps = res.data.data || [];
      const myCamps = allCamps.filter(
        (c: any) => c.headUserId === user?.id || c.headUser?.email === user?.email
      );
      const displayCamps = myCamps.length > 0 ? myCamps : allCamps;
      setCampaigns(displayCamps);

      if (displayCamps.length > 0) {
        const firstId = displayCamps[0].id;
        setSelectedCampaignId(firstId);
        fetchCampaignInvoices(firstId);
        setEditCampTitle(displayCamps[0].title || '');
        setEditCampDescription(displayCamps[0].description || '');
        setEditCampTarget(String(displayCamps[0].targetAmount || '50000'));
      }
    } catch (err) {
      console.error('Error fetching campaigns:', err);
    }
  };

  const fetchCampaignInvoices = async (campaignId: string) => {
    try {
      const res = await api.get(`/fundraising/${campaignId}/invoices`);
      setRecentInvoices(res.data.data || []);
    } catch {
      setRecentInvoices([]);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchCampaigns();
  }, []);

  useEffect(() => {
    if (setEventHeadStats) {
      setEventHeadStats({
        taskCount: tasks.length,
        claimCount: eventClaims.length,
      });
    }
  }, [tasks.length, eventClaims.length, setEventHeadStats]);

  // Filtered Attendees list
  const filteredAttendees = useMemo(() => {
    return attendees.filter((att) => {
      const matchesSearch =
        !attendeeSearch ||
        att.attendeeName?.toLowerCase().includes(attendeeSearch.toLowerCase()) ||
        att.attendeeEmail?.toLowerCase().includes(attendeeSearch.toLowerCase()) ||
        att.bookingReference?.toLowerCase().includes(attendeeSearch.toLowerCase()) ||
        att.phone?.toLowerCase().includes(attendeeSearch.toLowerCase());

      if (!matchesSearch) return false;

      if (attendeeFilter === 'CHECKED_IN') return att.isCheckedIn;
      if (attendeeFilter === 'AWAITING') return !att.isCheckedIn;
      return true;
    });
  }, [attendees, attendeeSearch, attendeeFilter]);

  // Statistics
  const checkInStats = useMemo(() => {
    const total = attendees.length;
    const checkedIn = attendees.filter((a) => a.isCheckedIn).length;
    const awaiting = total - checkedIn;
    const percentage = total > 0 ? Math.round((checkedIn / total) * 100) : 0;
    return { total, checkedIn, awaiting, percentage };
  }, [attendees]);

  // Handle Quick Ticket Check-In
  const handleValidateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanCode.trim()) return;

    setValidatingTicket(true);
    try {
      await api.post('/ticketing/check-in', {
        ticketCode: scanCode.trim(),
        bookingReference: scanCode.trim(),
      });
      addToast({
        type: 'success',
        title: 'Check-In Confirmed',
        message: `Pass ${scanCode} marked as checked-in. Attendance verified.`,
      });
      setScanCode('');
      if (selectedEventId) {
        await loadEventFullDetails(selectedEventId);
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Validation Failed',
        message: err.response?.data?.message || 'Invalid or already used pass code',
      });
    } finally {
      setValidatingTicket(false);
    }
  };

  // Handle Event Edit Save
  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId) return;

    setSavingEvent(true);
    try {
      await api.put(`/events/${selectedEventId}`, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        location: editLocation.trim(),
        imageUrl: editImageUrl.trim() || undefined,
        startDate: editStartDate ? new Date(editStartDate) : undefined,
        endDate: editEndDate ? new Date(editEndDate) : undefined,
        ticketPrice: Number(editTicketPrice),
        totalCapacity: Number(editCapacity),
        maxVolunteers: Number(editMaxVolunteers),
      });

      addToast({
        type: 'success',
        title: 'Event Updated',
        message: 'Assigned event details and schedule updated successfully.',
      });
      setEditEventModalOpen(false);
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update event details',
      });
    } finally {
      setSavingEvent(false);
    }
  };

  // Handle Task Submit (Create or Edit)
  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedEventId) return;

    setSavingTask(true);
    try {
      if (editingTask) {
        await api.put(`/events/${selectedEventId}/tasks/${editingTask.id}`, {
          title: taskTitle.trim(),
          description: taskDescription.trim() || undefined,
          priority: taskPriority,
          deadline: taskDeadline ? new Date(taskDeadline) : undefined,
          assignedToId: taskAssigneeId || undefined,
        });
        addToast({
          type: 'success',
          title: 'Task Updated',
          message: 'Volunteer task parameters saved.',
        });
        setEditingTask(null);
      } else {
        await api.post(`/events/${selectedEventId}/tasks`, {
          title: taskTitle.trim(),
          description: taskDescription.trim() || undefined,
          priority: taskPriority,
          deadline: taskDeadline ? new Date(taskDeadline) : undefined,
          assignedToId: taskAssigneeId || undefined,
        });
        addToast({
          type: 'success',
          title: 'Task Assigned',
          message: 'Task delegated to volunteer crew roster.',
        });
      }

      setTaskTitle('');
      setTaskDescription('');
      setTaskDeadline('');
      setTaskAssigneeId('');
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Task Operation Failed',
        message: err.response?.data?.message || 'Could not save task',
      });
    } finally {
      setSavingTask(false);
    }
  };

  // Handle Task Status Toggle
  const handleToggleTaskStatus = async (task: any) => {
    const nextStatus =
      task.status === 'COMPLETED' ? 'TODO' : task.status === 'TODO' ? 'IN_PROGRESS' : 'COMPLETED';
    try {
      await api.patch(`/events/${selectedEventId}/tasks/${task.id}/status`, {
        status: nextStatus,
      });
      addToast({
        type: 'success',
        title: 'Status Updated',
        message: `Task marked as ${nextStatus}.`,
      });
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Status Failed',
        message: err.response?.data?.message || 'Could not update task status',
      });
    }
  };

  // Handle Delete Task
  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to remove this duty assignment?')) return;
    try {
      await api.delete(`/events/${selectedEventId}/tasks/${taskId}`);
      addToast({
        type: 'success',
        title: 'Task Removed',
        message: 'Task deleted from volunteer roster.',
      });
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err.response?.data?.message || 'Could not delete task',
      });
    }
  };

  // Handle Assign Volunteer to Event
  const handleAssignVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTargetUserId.trim() || !selectedEventId) return;

    setAssigningVolunteer(true);
    try {
      await api.post(`/events/${selectedEventId}/volunteers/assign`, {
        targetUserId: assignTargetUserId.trim(),
        roleTitle: assignRoleTitle.trim(),
      });
      addToast({
        type: 'success',
        title: 'Volunteer Assigned',
        message: 'Volunteer successfully appointed to this event organizing crew.',
      });
      setVolunteerModalOpen(false);
      setAssignTargetUserId('');
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        message: err.response?.data?.message || 'Could not assign volunteer',
      });
    } finally {
      setAssigningVolunteer(false);
    }
  };

  // Handle Remove Volunteer from Event
  const handleRemoveVolunteer = async (userId: string) => {
    if (!confirm('Remove this volunteer from the assigned event crew?')) return;
    try {
      await api.delete(`/events/${selectedEventId}/volunteers/${userId}`);
      addToast({
        type: 'success',
        title: 'Volunteer Removed',
        message: 'Volunteer assignment revoked.',
      });
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Removal Failed',
        message: err.response?.data?.message || 'Could not remove volunteer',
      });
    }
  };

  // Handle Cash Invoice Generation for Craft Exhibition / Fundraiser
  const handleIssueInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId || !customerName.trim() || Number(invoiceAmount) <= 0) return;

    setInvoicingLoading(true);
    try {
      const res = await api.post(`/fundraising/${selectedCampaignId}/invoices`, {
        customerName: customerName.trim(),
        customerContact: customerContact.trim() || undefined,
        itemsPurchased: itemsPurchased.trim() || 'Handmade Craft / Exhibition Item',
        amount: Number(invoiceAmount),
        paymentMode,
      });

      const data = res.data.data;
      setIssuedReceipt(data);
      addToast({
        type: 'success',
        title: 'Invoice Issued',
        message: `Invoice #${data.invoiceNumber} recorded. ₹${invoiceAmount} credited to treasury.`,
      });

      setCustomerName('');
      setCustomerContact('');
      setItemsPurchased('');
      setInvoiceAmount('450');
      fetchCampaigns();
      fetchCampaignInvoices(selectedCampaignId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Invoice Failed',
        message: err.response?.data?.message || 'Could not generate invoice',
      });
    } finally {
      setInvoicingLoading(false);
    }
  };

  // Handle Save Fundraising Campaign Changes
  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId) return;

    setSavingCampaign(true);
    try {
      await api.put(`/fundraising/${selectedCampaignId}`, {
        title: editCampTitle.trim(),
        description: editCampDescription.trim(),
        targetAmount: Number(editCampTarget),
      });

      addToast({
        type: 'success',
        title: 'Campaign Updated',
        message: 'Fundraising campaign parameters saved successfully.',
      });
      setEditCampaignModalOpen(false);
      fetchCampaigns();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update fundraising campaign',
      });
    } finally {
      setSavingCampaign(false);
    }
  };

  // Handle Create Event Announcement
  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementContent.trim() || !selectedEventId) return;

    setPublishingAnnouncement(true);
    try {
      await api.post('/content/announcements', {
        title: announcementTitle.trim(),
        content: `[Category: ${announcementCategory}] ${announcementContent.trim()}`,
        targetAudience: 'EVENT_PARTICIPANTS',
        eventId: selectedEventId,
        sendBulkEmail,
      });

      addToast({
        type: 'success',
        title: 'Announcement Published',
        message: sendBulkEmail
          ? 'Bulletin published and email dispatch queued for registered attendees.'
          : 'Announcement posted to participant board.',
      });

      setAnnouncementTitle('');
      setAnnouncementContent('');
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Publish Failed',
        message: err.response?.data?.message || 'Could not publish announcement',
      });
    } finally {
      setPublishingAnnouncement(false);
    }
  };

  // Handle Delete Announcement
  const handleDeleteAnnouncement = async (announcementId: string) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/content/announcements/${announcementId}`);
      addToast({
        type: 'success',
        title: 'Announcement Removed',
        message: 'Bulletin withdrawn from public view.',
      });
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err.response?.data?.message || 'Could not remove announcement',
      });
    }
  };

  // Handle Submit Expense Claim
  const handleSubmitExpenseClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimAmount || Number(claimAmount) <= 0 || !claimDescription.trim() || !selectedEventId) {
      return;
    }

    setSubmittingClaim(true);
    try {
      await api.post('/finance/claims', {
        eventId: selectedEventId,
        category: claimCategory,
        amount: Number(claimAmount),
        description: claimDescription.trim(),
        receipts: claimReceiptUrl.trim()
          ? [{ fileUrl: claimReceiptUrl.trim(), extractedAmount: Number(claimAmount) }]
          : [],
      });

      addToast({
        type: 'success',
        title: 'Claim Submitted',
        message: 'Expense claim forwarded to the Treasurer for review and audit.',
      });

      setClaimAmount('');
      setClaimDescription('');
      setClaimReceiptUrl('');
      await loadEventFullDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Claim Failed',
        message: err.response?.data?.message || 'Could not submit expense claim',
      });
    } finally {
      setSubmittingClaim(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RotateCw className="w-6 h-6 animate-spin text-neutral-800" />
        <span className="text-xs font-medium text-neutral-500">Loading operations console...</span>
      </div>
    );
  }

  const activeCampaign = campaigns.find((c) => c.id === selectedCampaignId) || campaigns[0];
  const campaignCollected = Number(activeCampaign?.collectedAmount || 0);
  const campaignTarget = Number(activeCampaign?.targetAmount || 1);
  const campaignPercent = Math.min(100, Math.round((campaignCollected / campaignTarget) * 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* ================= 1. HEADER & EVENT SELECTOR ================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-900 text-white uppercase tracking-wider font-mono">
              EVENT HEAD CONSOLE
            </span>
            <span className="text-xs text-neutral-500 font-medium">Official Oversight</span>
          </div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {selectedEvent ? selectedEvent.title : 'Event Operations Deck'}
          </h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Scoped event management, attendance verification, volunteer tasking, and fundraising counters.
          </p>
        </div>

        {/* Event Selector Dropdown */}
        {events.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-600 shrink-0">Assigned Event:</span>
            <select
              value={selectedEventId}
              onChange={(e) => {
                setSelectedEventId(e.target.value);
                loadEventFullDetails(e.target.value);
              }}
              className="px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-bold bg-white text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 max-w-[260px] truncate"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* ================= 2. QUICK KPI METRICS STRIP ================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
            Registrations
          </span>
          <p className="text-xl font-black text-neutral-900 mt-1">{checkInStats.total}</p>
          <span className="text-[11px] text-neutral-500 mt-0.5 block">Total Issued Passes</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
            Checked-In
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-xl font-black text-emerald-600">{checkInStats.checkedIn}</p>
            <span className="text-xs font-bold text-neutral-500 font-mono">
              ({checkInStats.percentage}%)
            </span>
          </div>
          <span className="text-[11px] text-neutral-500 mt-0.5 block">Admitted into venue</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
            Volunteer Duties
          </span>
          <p className="text-xl font-black text-neutral-900 mt-1">{tasks.length}</p>
          <span className="text-[11px] text-neutral-500 mt-0.5 block">
            {tasks.filter((t) => t.status === 'COMPLETED').length} Finished
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
            Claims Tagged
          </span>
          <p className="text-xl font-black text-neutral-900 mt-1">{eventClaims.length}</p>
          <span className="text-[11px] text-neutral-500 mt-0.5 block">Treasurer Audited</span>
        </div>
      </div>

      {/* ================= 3. ACTIVE VIEW HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-200 gap-2.5">
        <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
          <span className="font-semibold text-neutral-400">Event Operations</span>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
          <span className="font-bold text-neutral-900 text-sm flex items-center gap-2">
            {activeTab === 'checkin' && (
              <>
                <QrCode className="w-4 h-4 text-neutral-900" /> Attendance & QR Scanner
              </>
            )}
            {activeTab === 'details' && (
              <>
                <Calendar className="w-4 h-4 text-neutral-900" /> Event Details & Schedule
              </>
            )}
            {activeTab === 'tasks' && (
              <>
                <ListTodo className="w-4 h-4 text-neutral-900" /> Volunteer Crew & Duties
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800">
                  {tasks.length}
                </span>
              </>
            )}
            {activeTab === 'fundraising' && (
              <>
                <HeartHandshake className="w-4 h-4 text-neutral-900" /> Fundraising & Invoices
              </>
            )}
            {activeTab === 'announcements' && (
              <>
                <Megaphone className="w-4 h-4 text-neutral-900" /> Bulletins & Participant Mailer
              </>
            )}
            {activeTab === 'expenses' && (
              <>
                <Receipt className="w-4 h-4 text-neutral-900" /> Expense Claims
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800">
                  {eventClaims.length}
                </span>
              </>
            )}
          </span>
        </div>

        {/* Responsive quick navigation selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label htmlFor="eh-quick-nav" className="text-[11px] font-semibold text-neutral-400 hidden sm:inline">
            Active Module:
          </label>
          <select
            id="eh-quick-nav"
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value as any)}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100 focus:outline-none focus:ring-1 focus:ring-neutral-900 transition-colors shadow-2xs"
          >
            <option value="checkin">Attendance & QR Scanner</option>
            <option value="details">Event Details & Schedule</option>
            <option value="tasks">Volunteer Crew & Duties ({tasks.length})</option>
            <option value="fundraising">Fundraising & Invoices</option>
            <option value="announcements">Bulletins & Participant Mailer</option>
            <option value="expenses">Expense Claims ({eventClaims.length})</option>
          </select>
        </div>
      </div>

      {/* ================= 4. TAB CONTENT PANELS ================= */}

      {/* ----------------- TAB A: CHECK-IN & ATTENDEE ROSTER ----------------- */}
      {activeTab === 'checkin' && (
        <div className="space-y-6">
          {/* Quick Scanner & Validation Bar */}
          <div className="p-4 sm:p-6 rounded-2xl bg-neutral-50 border border-neutral-200">
            <form
              onSubmit={handleValidateTicket}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-neutral-800" />
                  Direct Pass Check-In Scanner
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Scan QR code or type booking pass reference to admit attendees instantly.
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  value={scanCode}
                  onChange={(e) => setScanCode(e.target.value)}
                  placeholder="Pass code (e.g. SKY-2026-X)..."
                  className="px-3.5 py-2 text-xs font-mono rounded-xl border border-neutral-300 bg-white w-full sm:w-64 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
                <button
                  type="submit"
                  disabled={validatingTicket || !scanCode.trim()}
                  className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 disabled:opacity-50"
                >
                  {validatingTicket ? (
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  Admit Pass
                </button>
              </div>
            </form>
          </div>

          {/* Attendee Roster Table with Call Action */}
          <div className="rounded-2xl bg-white border border-neutral-200 overflow-hidden shadow-xs">
            <div className="p-4 sm:p-5 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-neutral-900">
                  Registered Participants Roster ({filteredAttendees.length})
                </h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Direct phone access provided for on-ground arrival coordination.
                </p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={attendeeSearch}
                    onChange={(e) => setAttendeeSearch(e.target.value)}
                    placeholder="Search attendee or pass..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                  />
                </div>

                <select
                  value={attendeeFilter}
                  onChange={(e) => setAttendeeFilter(e.target.value as any)}
                  className="px-3 py-1.5 text-xs font-medium rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                >
                  <option value="ALL">All Participants</option>
                  <option value="CHECKED_IN">Checked In Only</option>
                  <option value="AWAITING">Awaiting Arrival Only</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Pass Reference</th>
                    <th className="px-4 py-3">Attendee</th>
                    <th className="px-4 py-3">Pass Type</th>
                    <th className="px-4 py-3">Attendance Status</th>
                    <th className="px-4 py-3 text-right">Direct Call Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredAttendees.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-neutral-400 text-xs">
                        No participant records matching your query.
                      </td>
                    </tr>
                  ) : (
                    filteredAttendees.map((att, idx) => (
                      <tr key={idx} className="hover:bg-neutral-50/70 transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-neutral-900">
                          {att.bookingReference || att.ticketCode}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-bold text-neutral-900">{att.attendeeName}</p>
                          <p className="text-[11px] text-neutral-500">{att.attendeeEmail}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 text-neutral-700">
                            Confirmed
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {att.isCheckedIn ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              Checked In
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 text-neutral-600">
                              <Clock className="w-3 h-3" />
                              Awaiting Arrival
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {att.phone && att.phone !== 'N/A' ? (
                            <a
                              href={`tel:${att.phone}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-100 hover:bg-neutral-900 hover:text-white text-neutral-800 transition-colors"
                            >
                              <Phone className="w-3 h-3" />
                              Call ({att.phone})
                            </a>
                          ) : (
                            <span className="text-[11px] text-neutral-400 font-medium">No Phone</span>
                          )}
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

      {/* ----------------- TAB B: EVENT DETAILS & SCHEDULE EDITOR ----------------- */}
      {activeTab === 'details' && selectedEvent && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl bg-white border border-neutral-200 p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <h3 className="text-base font-bold text-neutral-900">Event Profile & Schedule</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Update descriptions, dates, venue, and volunteer limits permitted by Club President.
                </p>
              </div>

              <button
                onClick={() => setEditEventModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Parameters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-neutral-500">Event Title</span>
                <p className="font-bold text-neutral-900 text-sm mt-0.5">{selectedEvent.title}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-neutral-500">Venue / Location</span>
                <p className="font-medium text-neutral-900 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                  {selectedEvent.location || 'TBA'}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-neutral-500">Start Time</span>
                <p className="font-medium text-neutral-900 mt-0.5">
                  {selectedEvent.startDate
                    ? new Date(selectedEvent.startDate).toLocaleString()
                    : 'Not set'}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-neutral-500">End Time</span>
                <p className="font-medium text-neutral-900 mt-0.5">
                  {selectedEvent.endDate
                    ? new Date(selectedEvent.endDate).toLocaleString()
                    : 'Not set'}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-neutral-500">Capacity & Seats</span>
                <p className="font-medium text-neutral-900 mt-0.5">
                  {selectedEvent.availableSeats} available / {selectedEvent.totalCapacity} total
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-neutral-500">Volunteer Requirement</span>
                <p className="font-medium text-neutral-900 mt-0.5">
                  Max {selectedEvent.maxVolunteers || 10} crew members
                </p>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-neutral-500">Event Description</span>
              <p className="text-xs text-neutral-700 leading-relaxed mt-1 whitespace-pre-line p-3 rounded-xl bg-neutral-50 border border-neutral-100">
                {selectedEvent.description || 'No description provided.'}
              </p>
            </div>
          </div>

          {/* Assigned Officials & Volunteers Sidebar */}
          <div className="rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Assigned Event Leadership
            </h4>

            <div className="space-y-2">
              {selectedEvent.assignedHeads?.map((h: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-neutral-900">{h.user?.name}</p>
                    <p className="text-[11px] text-neutral-500">{h.user?.email}</p>
                  </div>
                  <span className="text-[10px] font-bold bg-neutral-900 text-white px-2 py-0.5 rounded-full font-mono">
                    HEAD
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-neutral-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-neutral-900">Volunteer Crew</span>
                <button
                  onClick={() => setVolunteerModalOpen(true)}
                  className="text-[11px] font-bold text-neutral-900 hover:underline flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" />
                  Add
                </button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {selectedEvent.assignedVolunteers?.length === 0 ? (
                  <p className="text-[11px] text-neutral-400 py-3 text-center">
                    No volunteers appointed yet.
                  </p>
                ) : (
                  selectedEvent.assignedVolunteers?.map((v: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-neutral-900 truncate">{v.user?.name}</p>
                        <p className="text-[10px] text-neutral-500 truncate">{v.roleTitle}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveVolunteer(v.userId || v.user?.id)}
                        className="text-neutral-400 hover:text-rose-600 p-1 rounded-lg"
                        title="Remove volunteer"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB C: VOLUNTEER CREW & DUTY TASKS ----------------- */}
      {activeTab === 'tasks' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Task Form */}
          <div className="rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-neutral-800" />
              {editingTask ? 'Edit Duty Task' : 'Delegate Volunteer Duty'}
            </h3>

            <form onSubmit={handleSaveTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Stage AV setup & microphones"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Detailed Instructions
                </label>
                <textarea
                  rows={2}
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Specify duty checkpoint, instructions..."
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                    Deadline
                  </label>
                  <input
                    type="datetime-local"
                    value={taskDeadline}
                    onChange={(e) => setTaskDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Assign to Volunteer Crew Member
                </label>
                <select
                  value={taskAssigneeId}
                  onChange={(e) => setTaskAssigneeId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                >
                  <option value="">Unassigned (Open Duty)</option>
                  {selectedEvent?.assignedVolunteers?.map((v: any) => (
                    <option key={v.user?.id} value={v.user?.id}>
                      {v.user?.name} ({v.roleTitle})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                {editingTask && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(null);
                      setTaskTitle('');
                      setTaskDescription('');
                    }}
                    className="flex-1 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={savingTask}
                  className="flex-1 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold transition-all disabled:opacity-50"
                >
                  {savingTask ? 'Saving...' : editingTask ? 'Update Task' : 'Publish Task'}
                </button>
              </div>
            </form>
          </div>

          {/* Active Tasks List */}
          <div className="lg:col-span-2 rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="text-sm font-bold text-neutral-900">
                Duty Board ({tasks.length} Assigned Tasks)
              </h3>
              <span className="text-[11px] text-neutral-500 font-medium">
                Real-time volunteer status updates
              </span>
            </div>

            <div className="space-y-3">
              {tasks.length === 0 ? (
                <div className="py-12 text-center text-xs text-neutral-400">
                  No duties created for this event yet. Use the form on the left to assign tasks.
                </div>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            task.priority === 'URGENT'
                              ? 'bg-rose-100 text-rose-700'
                              : task.priority === 'HIGH'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-neutral-200 text-neutral-700'
                          }`}
                        >
                          {task.priority}
                        </span>
                        <p className="font-bold text-neutral-900 text-sm">{task.title}</p>
                      </div>
                      {task.description && (
                        <p className="text-neutral-600 text-[11px]">{task.description}</p>
                      )}
                      <div className="flex items-center gap-3 text-[11px] text-neutral-500 pt-1">
                        <span>
                          Assigned to: <strong>{task.assignedTo?.name || 'Open to all'}</strong>
                        </span>
                        {task.deadline && (
                          <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleToggleTaskStatus(task)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                          task.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-white text-neutral-800 border-neutral-300 hover:bg-neutral-100'
                        }`}
                      >
                        {task.status === 'COMPLETED' ? 'Done' : 'Mark Done'}
                      </button>

                      <button
                        onClick={() => {
                          setEditingTask(task);
                          setTaskTitle(task.title);
                          setTaskDescription(task.description || '');
                          setTaskPriority(task.priority || 'MEDIUM');
                          setTaskAssigneeId(task.assignedToId || '');
                        }}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200"
                        title="Edit task"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB D: FUNDRAISING & CASH INVOICES ----------------- */}
      {activeTab === 'fundraising' && (
        <div className="space-y-6">
          {/* Top Campaign Bar & Selector */}
          <div className="p-6 rounded-2xl bg-white border border-neutral-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  Assigned Cause / Craft Exhibition
                </span>
                <h3 className="text-lg font-black text-neutral-900">
                  {activeCampaign?.title || 'Fundraising Activities'}
                </h3>
                <p className="text-xs text-neutral-600 mt-0.5">
                  Record on-ground cash sales and issue audit-verified receipts. Revenue updates in real-time.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {campaigns.length > 1 && (
                  <select
                    value={selectedCampaignId}
                    onChange={(e) => {
                      setSelectedCampaignId(e.target.value);
                      fetchCampaignInvoices(e.target.value);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-bold bg-white"
                  >
                    {campaigns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  onClick={() => setEditCampaignModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Campaign
                </button>
              </div>
            </div>

            {/* Real-time Progress Bar */}
            {activeCampaign && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-neutral-700">Collection Milestone:</span>
                  <span className="font-mono font-bold text-neutral-900">
                    ₹{campaignCollected.toLocaleString('en-IN')} / ₹
                    {campaignTarget.toLocaleString('en-IN')} ({campaignPercent}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-neutral-900 rounded-full transition-all duration-300"
                    style={{ width: `${campaignPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Invoice Generation Counter & Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cash Invoice Form */}
            <div className="rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
              <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-neutral-800" />
                Issue Cash Sale Invoice
              </h4>

              {issuedReceipt ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between font-mono font-bold text-emerald-800">
                    <span>INVOICE RECORDED</span>
                    <span>{issuedReceipt.invoiceNumber}</span>
                  </div>
                  <div className="space-y-1 text-neutral-800">
                    <div>Customer: <strong>{issuedReceipt.customerName}</strong></div>
                    <div>Items: {issuedReceipt.itemsPurchased}</div>
                    <div>Payment: <strong>CASH (Desk)</strong></div>
                    <div className="font-mono font-bold pt-1 border-t border-emerald-200 text-sm">
                      Amount: ₹{issuedReceipt.amount}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => window.print()}
                      className="flex-1 py-2 rounded-xl bg-white border border-neutral-300 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-neutral-100"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Receipt
                    </button>
                    <button
                      onClick={() => setIssuedReceipt(null)}
                      className="flex-1 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold"
                    >
                      Next Sale
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleIssueInvoice} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                      Customer Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Ramesh Patel"
                      className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                        Phone / Contact
                      </label>
                      <input
                        type="text"
                        value={customerContact}
                        onChange={(e) => setCustomerContact(e.target.value)}
                        placeholder="+91 98765 00000"
                        className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                        Amount (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={invoiceAmount}
                        onChange={(e) => setInvoiceAmount(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                      Items Sold / Craft Description *
                    </label>
                    <input
                      type="text"
                      required
                      value={itemsPurchased}
                      onChange={(e) => setItemsPurchased(e.target.value)}
                      placeholder="e.g. 2x Ceramic Pots, 1x Handmade Bookmark"
                      className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={invoicingLoading}
                    className="w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {invoicingLoading ? (
                      <RotateCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Receipt className="w-4 h-4" />
                    )}
                    Generate Invoice & Credit ₹{invoiceAmount}
                  </button>
                </form>
              )}
            </div>

            {/* Recent Invoices Ledger */}
            <div className="rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
              <h4 className="text-sm font-bold text-neutral-900 flex items-center justify-between pb-3 border-b border-neutral-100">
                <span>Recent Customer Receipts</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-neutral-100 font-bold">
                  {recentInvoices.length} Total
                </span>
              </h4>

              <div className="space-y-2 max-h-72 overflow-y-auto">
                {recentInvoices.length === 0 ? (
                  <p className="text-xs text-neutral-400 text-center py-10">
                    No sales invoices issued for this activity yet.
                  </p>
                ) : (
                  recentInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-bold text-[11px] text-neutral-900">
                          {inv.receiptNumber}
                        </div>
                        <p className="font-semibold text-neutral-900 truncate">{inv.donorName}</p>
                        <p className="text-[11px] text-neutral-500 truncate">{inv.notes}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-sm text-neutral-900">
                          ₹{inv.amount}
                        </span>
                        <span className="block text-[10px] text-emerald-600 font-bold">Credited</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB E: EVENT ANNOUNCEMENTS & MAILER ----------------- */}
      {activeTab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Announcement Form */}
          <div className="rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-neutral-800" />
              Publish Event Bulletin
            </h3>

            <form onSubmit={handlePublishAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Bulletin Category
                </label>
                <select
                  value={announcementCategory}
                  onChange={(e) => setAnnouncementCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                >
                  <option value="ROUNDS_QUALIFIERS">Rounds & Qualifiers</option>
                  <option value="WINNERS_RUNNERS">Winners & Runners-Up</option>
                  <option value="SCHEDULE_UPDATE">Schedule Change</option>
                  <option value="GENERAL_INSTRUCTIONS">General Instructions</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  placeholder="e.g. Round 2 Qualifiers & Stage Allocation"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Announcement Details *
                </label>
                <textarea
                  required
                  rows={4}
                  value={announcementContent}
                  onChange={(e) => setAnnouncementContent(e.target.value)}
                  placeholder="List round qualifiers, room numbers, winners, and reporting times..."
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="bulkEmail"
                  checked={sendBulkEmail}
                  onChange={(e) => setSendBulkEmail(e.target.checked)}
                  className="rounded border-neutral-300 text-neutral-900 focus:ring-0"
                />
                <label htmlFor="bulkEmail" className="text-xs text-neutral-700 font-medium">
                  Dispatch bulk email notification to all registered attendees via SMTP
                </label>
              </div>

              <button
                type="submit"
                disabled={publishingAnnouncement}
                className="w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {publishingAnnouncement ? (
                  <RotateCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Publish & Broadcast
              </button>
            </form>
          </div>

          {/* Published Announcements List */}
          <div className="lg:col-span-2 rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 pb-3 border-b border-neutral-100">
              Published Event Bulletins ({eventAnnouncements.length})
            </h3>

            <div className="space-y-3">
              {eventAnnouncements.length === 0 ? (
                <p className="text-xs text-neutral-400 text-center py-12">
                  No bulletins published for this event yet. Use the composer on the left to post announcements.
                </p>
              ) : (
                eventAnnouncements.map((ann) => (
                  <div
                    key={ann.id}
                    className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-neutral-900 text-sm">{ann.title}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-neutral-400 font-medium">
                          {new Date(ann.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => handleDeleteAnnouncement(ann.id)}
                          className="text-neutral-400 hover:text-rose-600 p-1 rounded-lg"
                          title="Delete announcement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
                      {ann.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB F: EVENT EXPENSE CLAIMS ----------------- */}
      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submit Claim Form */}
          <div className="rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-neutral-800" />
              Submit Event Expense Claim
            </h3>

            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-[11px] text-neutral-600">
              Claims submitted here are tagged to <strong>{selectedEvent?.title}</strong> and audited exclusively by the Treasurer.
            </div>

            <form onSubmit={handleSubmitExpenseClaim} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Expense Category *
                </label>
                <select
                  value={claimCategory}
                  onChange={(e) => setClaimCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                >
                  <option value="SUPPLIES">Supplies & Stationery</option>
                  <option value="TRAVEL">Travel & Logistics</option>
                  <option value="VENUE">Venue & Decor</option>
                  <option value="FOOD_BEVERAGE">Food & Refreshments</option>
                  <option value="MARKETING">Marketing & Printing</option>
                  <option value="EQUIPMENT">Audio/Visual Equipment</option>
                  <option value="MISCELLANEOUS">Miscellaneous</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(e.target.value)}
                  placeholder="e.g. 1500"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Description / Justification *
                </label>
                <textarea
                  required
                  rows={3}
                  value={claimDescription}
                  onChange={(e) => setClaimDescription(e.target.value)}
                  placeholder="State items purchased and justification for this event..."
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Receipt Image URL
                </label>
                <input
                  type="text"
                  value={claimReceiptUrl}
                  onChange={(e) => setClaimReceiptUrl(e.target.value)}
                  placeholder="https://... receipt image link"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingClaim}
                className="w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submittingClaim ? <RotateCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Submit Claim to Treasurer
              </button>
            </form>
          </div>

          {/* Claims History Table */}
          <div className="lg:col-span-2 rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 pb-3 border-b border-neutral-100">
              Event Expense Claims ({eventClaims.length})
            </h3>

            <div className="space-y-3">
              {eventClaims.length === 0 ? (
                <p className="text-xs text-neutral-400 text-center py-12">
                  No expense claims submitted for this event yet.
                </p>
              ) : (
                eventClaims.map((claim) => (
                  <div
                    key={claim.id}
                    className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-neutral-900 text-xs">
                          {claim.claimNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-200 text-neutral-700">
                          {claim.category}
                        </span>
                      </div>
                      <p className="text-neutral-700 mt-1">{claim.description}</p>
                      {claim.rejectionReason && (
                        <p className="text-[11px] text-rose-600 mt-1 font-medium">
                          Treasurer Note: {claim.rejectionReason}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-black text-sm text-neutral-900 block">
                        ₹{claim.amount}
                      </span>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold mt-1 ${
                          claim.status === 'REIMBURSED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : claim.status === 'APPROVED'
                            ? 'bg-blue-100 text-blue-800'
                            : claim.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {claim.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= 5. MODALS ================= */}

      {/* Edit Event Parameters Modal */}
      {editEventModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-neutral-200 shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="text-sm font-bold text-neutral-900">Edit Event Details</h3>
              <button
                onClick={() => setEditEventModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Venue / Location</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Start Date & Time</label>
                  <input
                    type="datetime-local"
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">End Date & Time</label>
                  <input
                    type="datetime-local"
                    value={editEndDate}
                    onChange={(e) => setEditEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Total Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={editCapacity}
                    onChange={(e) => setEditCapacity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Max Volunteers</label>
                  <input
                    type="number"
                    min="1"
                    value={editMaxVolunteers}
                    onChange={(e) => setEditMaxVolunteers(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Banner Image URL</label>
                <input
                  type="text"
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditEventModalOpen(false)}
                  className="flex-1 py-2 rounded-xl border border-neutral-300 font-semibold text-neutral-700 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEvent}
                  className="flex-1 py-2 rounded-xl bg-neutral-900 text-white font-bold text-xs disabled:opacity-50"
                >
                  {savingEvent ? 'Saving...' : 'Save Parameters'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Campaign Modal */}
      {editCampaignModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-neutral-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="text-sm font-bold text-neutral-900">Edit Campaign Parameters</h3>
              <button
                onClick={() => setEditCampaignModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCampaign} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={editCampTitle}
                  onChange={(e) => setEditCampTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Target Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={editCampTarget}
                  onChange={(e) => setEditCampTarget(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={editCampDescription}
                  onChange={(e) => setEditCampDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditCampaignModalOpen(false)}
                  className="flex-1 py-2 rounded-xl border border-neutral-300 font-semibold text-neutral-700 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCampaign}
                  className="flex-1 py-2 rounded-xl bg-neutral-900 text-white font-bold text-xs disabled:opacity-50"
                >
                  {savingCampaign ? 'Saving...' : 'Update Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Volunteer Modal */}
      {volunteerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-neutral-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="text-sm font-bold text-neutral-900">Assign Volunteer to Event</h3>
              <button
                onClick={() => setVolunteerModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAssignVolunteer} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  User ID / Registered Member ID *
                </label>
                <input
                  type="text"
                  required
                  value={assignTargetUserId}
                  onChange={(e) => setAssignTargetUserId(e.target.value)}
                  placeholder="Paste user ID..."
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                  Role Title / Duty Designation
                </label>
                <input
                  type="text"
                  value={assignRoleTitle}
                  onChange={(e) => setAssignRoleTitle(e.target.value)}
                  placeholder="e.g. Registration Desk Coordinator"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setVolunteerModalOpen(false)}
                  className="flex-1 py-2 rounded-xl border border-neutral-300 font-semibold text-neutral-700 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigningVolunteer}
                  className="flex-1 py-2 rounded-xl bg-neutral-900 text-white font-bold text-xs disabled:opacity-50"
                >
                  {assigningVolunteer ? 'Assigning...' : 'Appoint Volunteer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  Users,
  CheckCircle2,
  QrCode,
  Phone,
  RotateCw,
  PlusCircle,
  Search,
  ListTodo,
  Calendar,
  Edit2,
  Trash2,
  Printer,
  HeartHandshake,
  DollarSign,
  Megaphone,
  Receipt,
  X,
  Clock,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export const EventHeadDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const [events, setEvents] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [attendees, setAttendees] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [fundraisers, setFundraisers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Active sub-tab in Event Head Deck
  const [activeTab, setActiveTab] = useState<'attendees' | 'tasks' | 'fundraising' | 'announcements' | 'expenses'>('attendees');

  // Craft Exhibition & Customer Invoicing State
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [itemsPurchased, setItemsPurchased] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('450');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'CASH' | 'CARD'>('UPI');
  const [invoicingLoading, setInvoicingLoading] = useState(false);
  const [issuedReceipt, setIssuedReceipt] = useState<any | null>(null);
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);

  // QR / Pass Validation
  const [scanCode, setScanCode] = useState('');
  const [scanning, setScanning] = useState(false);

  // Edit Event Modal
  const [editEventOpen, setEditEventOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');

  // Task Creation & Edit Modal
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskCategory, setTaskCategory] = useState('Logistics');
  const [taskPriority, setTaskPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [editingTask, setEditingTask] = useState<any | null>(null);

  // Cash Donation / Invoice for Fundraisers
  const [donationModalOpen, setDonationModalOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donationAmount, setDonationAmount] = useState('');
  const [donationNotes, setDonationNotes] = useState('Cash donation at entry registration table');
  const [generatedInvoice, setGeneratedInvoice] = useState<any | null>(null);

  // Event Announcement Modal
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annSendEmail, setAnnSendEmail] = useState(false);

  // Event Expense Claim Modal
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimAmount, setClaimAmount] = useState('');
  const [claimDescription, setClaimDescription] = useState('');
  const [claimCategory, setClaimCategory] = useState('OPERATIONS');
  const [claimReceiptUrl, setClaimReceiptUrl] = useState('');

  const fetchEventsAndData = async () => {
    try {
      const [eventsRes, fundRes] = await Promise.all([
        api.get('/events').catch(() => ({ data: { data: [] } })),
        api.get('/fundraising').catch(() => ({ data: { data: [] } })),
      ]);

      const allEvents = eventsRes.data.data || [];
      setEvents(allEvents);
      setFundraisers(fundRes.data.data || []);

      if (allEvents.length > 0) {
        const myEvent =
          allEvents.find((e: any) =>
            e.assignedHeads?.some(
              (h: any) =>
                h.userId === user?.id ||
                h.user?.id === user?.id ||
                h.user?.email === user?.email
            )
          ) || allEvents[0];

        setSelectedEventId(myEvent.id);
        fetchEventDetails(myEvent.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventDetails = async (eventId: string) => {
    try {
      const [attRes, taskRes] = await Promise.all([
        api.get(`/events/${eventId}/participants`).catch(() => 
          api.get(`/events/${eventId}/attendees`).catch(() => ({ data: { data: [] } }))
        ),
        api.get(`/events/${eventId}/tasks`).catch(() => ({ data: { data: [] } })),
      ]);
      setAttendees(attRes.data?.data || []);
      setTasks(taskRes.data?.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCampaignsAndInvoices = async () => {
    try {
      const res = await api.get('/fundraising');
      const camps = res.data.data || [];
      setCampaigns(camps);
      if (camps.length > 0) {
        const myCamp =
          camps.find((c: any) => c.headUserId === user?.id || c.headUser?.email === user?.email) || camps[0];
        setSelectedCampaignId(myCamp.id);
        fetchCampaignInvoices(myCamp.id);
      }
    } catch (err) {
      console.error(err);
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

  const handleIssueExhibitionInvoice = async (e: React.FormEvent) => {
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
        title: 'Exhibition Invoice Issued!',
        message: `Invoice #${data.invoiceNumber} recorded. ₹${invoiceAmount} credited to organization revenue ledger.`,
      });
      setCustomerName('');
      setCustomerContact('');
      setItemsPurchased('');
      setInvoiceAmount('450');
      fetchCampaignsAndInvoices();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Invoice Failed',
        message: err.response?.data?.message || 'Could not issue invoice',
      });
    } finally {
      setInvoicingLoading(false);
    }
  };

  useEffect(() => {
    fetchEventsAndData();
    fetchCampaignsAndInvoices();
  }, []);

  const currentEvent = events.find((e) => e.id === selectedEventId);

  // Validate QR Ticket
  const handleValidateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanCode.trim()) return;

    setScanning(true);
    try {
      await api.post('/ticketing/check-in', {
        bookingReference: scanCode.trim(),
      });
      addToast({
        type: 'success',
        title: 'Check-in Confirmed!',
        message: `Pass #${scanCode} validated. Attendee admitted.`,
      });
      setScanCode('');
      if (selectedEventId) fetchEventDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Validation Failed',
        message: err.response?.data?.message || 'Invalid or already used QR ticket',
      });
    } finally {
      setScanning(false);
    }
  };

  // Open Edit Event Modal
  const openEditEvent = () => {
    if (!currentEvent) return;
    setEditTitle(currentEvent.title || '');
    setEditDescription(currentEvent.description || '');
    setEditLocation(currentEvent.location || '');
    setEditStartDate(currentEvent.startDate ? currentEvent.startDate.slice(0, 16) : '');
    setEditEndDate(currentEvent.endDate ? currentEvent.endDate.slice(0, 16) : '');
    setEditImageUrl(currentEvent.imageUrl || '');
    setEditEventOpen(true);
  };

  // Handle Event Update
  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId) return;

    try {
      await api.put(`/events/${selectedEventId}`, {
        title: editTitle,
        description: editDescription,
        location: editLocation,
        startDate: editStartDate ? new Date(editStartDate).toISOString() : undefined,
        endDate: editEndDate ? new Date(editEndDate).toISOString() : undefined,
        imageUrl: editImageUrl || undefined,
      });
      addToast({
        type: 'success',
        title: 'Event Details Updated',
        message: 'Updated schedules and descriptions saved.',
      });
      setEditEventOpen(false);
      fetchEventsAndData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update event details.',
      });
    }
  };

  // Create or Update Task
  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedEventId) return;

    try {
      if (editingTask) {
        await api.put(`/events/${selectedEventId}/tasks/${editingTask.id}`, {
          title: taskTitle,
          description: taskDescription,
          priority: taskPriority,
          deadline: taskDeadline || undefined,
        });
        addToast({
          type: 'success',
          title: 'Task Updated',
          message: 'Volunteer task parameters updated.',
        });
      } else {
        await api.post(`/events/${selectedEventId}/tasks`, {
          title: taskTitle,
          description: taskDescription,
          priority: taskPriority,
          deadline: taskDeadline || undefined,
        });
        addToast({
          type: 'success',
          title: 'Task Assigned',
          message: 'Task published to the volunteer crew board.',
        });
      }
      setCreateTaskOpen(false);
      setEditingTask(null);
      setTaskTitle('');
      setTaskDescription('');
      fetchEventDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Task Save Failed',
        message: err.response?.data?.message || 'Could not save volunteer task.',
      });
    }
  };

  // Toggle Task Status
  const handleToggleTaskStatus = async (task: any) => {
    const nextStatus = task.status === 'COMPLETED' ? 'TODO' : 'COMPLETED';
    try {
      await api.patch(`/events/${selectedEventId}/tasks/${task.id}/status`, {
        status: nextStatus,
      });
      fetchEventDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Status Update Failed',
        message: err.response?.data?.message || 'Could not update task status',
      });
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm('Are you sure you want to delete this volunteer task?')) return;
    try {
      await api.delete(`/events/${selectedEventId}/tasks/${taskId}`);
      addToast({
        type: 'success',
        title: 'Task Deleted',
        message: 'Task removed from volunteer crew board.',
      });
      fetchEventDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err.response?.data?.message || 'Could not delete task',
      });
    }
  };

  // Open Edit Task Modal
  const openEditTask = (task: any) => {
    setEditingTask(task);
    setTaskTitle(task.title || '');
    setTaskDescription(task.description || '');
    setTaskPriority(task.priority || 'MEDIUM');
    setTaskDeadline(task.deadline ? task.deadline.slice(0, 16) : '');
    setCreateTaskOpen(true);
  };

  // Handle Cash Donation Submission (Fundraising Invoice Generation)
  const handleRecordDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(donationAmount);
    if (!selectedCampaignId || !parsedAmount || parsedAmount <= 0) return;

    try {
      const res = await api.post(`/fundraising/${selectedCampaignId}/collections`, {
        amount: parsedAmount,
        donorName: donorName || 'Anonymous Supporter',
        donorPhone,
        donorEmail,
        notes: donationNotes,
      });
      const invoiceData = res.data?.data;
      addToast({
        type: 'success',
        title: 'Cash Donation Logged',
        message: `Invoice #${invoiceData?.invoiceNumber} generated for ₹${parsedAmount}.`,
      });
      setDonationModalOpen(false);
      setDonationAmount('');
      setDonorName('');
      setDonorPhone('');
      setDonorEmail('');
      setGeneratedInvoice(invoiceData);
      fetchEventsAndData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Collection Failed',
        message: err.response?.data?.message || 'Could not log cash collection',
      });
    }
  };

  // Handle Event Announcement Submission
  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    try {
      await api.post('/content/announcements', {
        title: annTitle,
        content: annContent,
        targetAudience: 'EVENT_PARTICIPANTS',
        eventId: selectedEventId,
        sendEmail: annSendEmail,
      });
      addToast({
        type: 'success',
        title: 'Event Announcement Published',
        message: annSendEmail
          ? 'Broadcasted to registered event participants and dispatched via email.'
          : 'Announcement posted to participant feeds.',
      });
      setAnnouncementOpen(false);
      setAnnTitle('');
      setAnnContent('');
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Broadcast Failed',
        message: err.response?.data?.message || 'Could not publish announcement',
      });
    }
  };

  // Handle Expense Claim Submission
  const handleSubmitExpenseClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(claimAmount);
    if (!parsedAmount || parsedAmount <= 0 || !claimDescription) return;

    try {
      await api.post('/finance/claims', {
        amount: parsedAmount,
        description: claimDescription,
        category: claimCategory,
        receiptUrl: claimReceiptUrl || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400',
        eventId: selectedEventId,
      });
      addToast({
        type: 'success',
        title: 'Expense Claim Submitted',
        message: `Claim for ₹${parsedAmount} logged for Treasurer dual-authorization.`,
      });
      setClaimOpen(false);
      setClaimAmount('');
      setClaimDescription('');
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Claim Submission Failed',
        message: err.response?.data?.message || 'Could not submit claim',
      });
    }
  };

  const checkedInCount = attendees.filter((a) => a.isCheckedIn || a.checkedIn).length;
  const attendanceRate = attendees.length > 0 ? Math.round((checkedInCount / attendees.length) * 100) : 0;

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/*
    </div>
  );
};

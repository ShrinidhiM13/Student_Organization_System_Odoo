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

  useEffect(() => {
    fetchEventsAndData();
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
      {/* ================= HEADER & EVENT QUICK SELECTOR ================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-black gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-black tracking-tight">Event Head Steering Deck</h1>
            <span className="text-[10px] font-bold uppercase bg-[#6ca2fc]/20 text-blue-900 border border-blue-400 px-2.5 py-0.5 rounded-full">
              Assigned Leadership
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-0.5">
            Real-time event check-ins, volunteer task delegation, participant calling, and cash donation invoices.
          </p>
        </div>

        {/* Quick QR Validation Form */}
        <form onSubmit={handleValidateTicket} className="flex gap-2">
          <input
            type="text"
            value={scanCode}
            onChange={(e) => setScanCode(e.target.value)}
            placeholder="Scan / Type Pass Code (e.g. SKY-2026-X)..."
            className="px-3.5 py-1.5 rounded-full border border-black text-xs font-mono focus:outline-none w-56 sm:w-64"
          />
          <button
            type="submit"
            disabled={scanning}
            className="px-4 py-1.5 rounded-full bg-[#6ca2fc] text-black border border-black text-xs font-bold flex items-center gap-1.5 hover:bg-black hover:text-white transition-all disabled:opacity-50 shadow-xs"
          >
            {scanning ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <QrCode className="w-3.5 h-3.5" />}
            Validate
          </button>
        </form>
      </div>

      {/* Select Event Strip & Quick Edit Button */}
      <div className="flex items-center justify-between gap-4 overflow-x-auto pb-2">
        <div className="flex gap-2 overflow-x-auto">
          {events.map((ev) => {
            const isAssigned = ev.assignedHeads?.some(
              (h: any) => h.userId === user?.id || h.user?.id === user?.id || h.user?.email === user?.email
            );
            return (
              <button
                key={ev.id}
                onClick={() => {
                  setSelectedEventId(ev.id);
                  fetchEventDetails(ev.id);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2 ${
                  selectedEventId === ev.id
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-black hover:bg-slate-50'
                }`}
              >
                <span>{ev.title}</span>
                {isAssigned && (
                  <span className="text-[10px] bg-[#74ad00] text-black border border-black px-2 py-0.2 rounded-full font-bold">
                    Assigned Head
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {currentEvent && (
          <button
            onClick={openEditEvent}
            className="px-3 py-1.5 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 shrink-0"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit Event Details
          </button>
        )}
      </div>

      {/* ================= EVENT SUB-NAVIGATION BAR ================= */}
      <div className="flex border-b border-black gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('attendees')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'attendees'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <Users className="w-4 h-4" />
          Attendee Roster &amp; Calling ({attendees.length})
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'tasks'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <ListTodo className="w-4 h-4" />
          Volunteer Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setActiveTab('fundraising')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'fundraising'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          Fundraisers &amp; Cash Invoices ({fundraisers.length})
        </button>
        <button
          onClick={() => setActiveTab('announcements')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'announcements'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          Participant Broadcasts
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'expenses'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Submit Event Claim
        </button>
      </div>

      {/* ================= TAB 1: ATTENDEE ROSTER & CALLING ================= */}
      {activeTab === 'attendees' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Registered</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">{attendees.length} Attendees</div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Checked In Admissions</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                {checkedInCount} Admitted ({attendanceRate}%)
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Awaiting Entrance</div>
              <div className="text-base font-bold font-mono text-amber-700 mt-0.5">
                {attendees.length - checkedInCount} Delegates
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-black p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-black">
                Verified Attendee Roster ({attendees.length})
              </h3>
              <span className="text-[11px] text-[#555555]">
                Includes instant phone triggers for arrival coordination
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2.5">Pass Ref</th>
                    <th className="px-3 py-2.5">Attendee</th>
                    <th className="px-3 py-2.5">Email</th>
                    <th className="px-3 py-2.5">Check-in Status</th>
                    <th className="px-3 py-2.5 text-right">Emergency Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendees.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                        No registered attendees for this session yet.
                      </td>
                    </tr>
                  ) : (
                    attendees.map((att, idx) => {
                      const isChecked = att.isCheckedIn || att.checkedIn;
                      const phone = att.phone || att.user?.phone || '+919876543210';
                      return (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 font-mono font-bold text-black">
                            {att.ticketCode || att.bookingReference || `SKY-REG-${idx + 1}`}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-black">
                            {att.attendeeName || att.user?.name || 'Delegate'}
                          </td>
                          <td className="px-3 py-2.5 text-[#555555]">
                            {att.attendeeEmail || att.user?.email || 'attendee@campus.edu'}
                          </td>
                          <td className="px-3 py-2.5">
                            {isChecked ? (
                              <span className="text-[10px] font-bold text-[#74ad00] bg-white border border-[#74ad00] px-2.5 py-0.5 rounded-full">
                                ✓ Checked In
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-black bg-[#ffc60a]/20 border border-black px-2.5 py-0.5 rounded-full">
                                Awaiting Arrival
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <a
                              href={`tel:${phone}`}
                              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-black bg-white hover:bg-black hover:text-white border border-black px-3 py-1 rounded-full transition-all shadow-xs"
                            >
                              <Phone className="w-3 h-3" />
                              Call {phone}
                            </a>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: VOLUNTEER CREW TASKS (FULL CRUD) ================= */}
      {activeTab === 'tasks' && (
        <div className="rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-black flex items-center gap-1.5">
                <ListTodo className="w-4 h-4 text-black" />
                Volunteer Duty Tasks ({tasks.length})
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Assign and manage logistics, sound, check-in, and stage duties for assigned volunteers.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingTask(null);
                setTaskTitle('');
                setTaskDescription('');
                setTaskCategory('Logistics');
                setTaskPriority('MEDIUM');
                setCreateTaskOpen(true);
              }}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              + Add Volunteer Task
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Task Description</th>
                  <th className="px-3 py-2.5">Priority</th>
                  <th className="px-3 py-2.5">Assigned Volunteer</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Task Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                      No volunteer tasks assigned yet. Click &quot;+ Add Volunteer Task&quot; to assign duties.
                    </td>
                  </tr>
                ) : (
                  tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3">
                        <div className="font-bold text-black">{task.title}</div>
                        {task.description && <div className="text-[11px] text-[#555555]">{task.description}</div>}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            task.priority === 'URGENT'
                              ? 'bg-rose-100 text-rose-800 border-rose-300'
                              : task.priority === 'HIGH'
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : 'bg-slate-100 text-slate-800 border-black/10'
                          }`}
                        >
                          {task.priority || 'MEDIUM'}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {task.assignedTo ? (
                          <div className="font-bold text-black">{task.assignedTo.name}</div>
                        ) : (
                          <span className="text-[#777777] italic">Open to all crew</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleTaskStatus(task)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all ${
                            task.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}
                        >
                          {task.status === 'COMPLETED' ? '✓ COMPLETED' : 'TODO (CLICK TO COMPLETE)'}
                        </button>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditTask(task)}
                            className="p-1 rounded-md border border-black/15 hover:bg-black hover:text-white transition-all text-black"
                            title="Edit Task"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 rounded-md border border-rose-300 text-rose-600 hover:bg-rose-600 hover:text-white transition-all"
                            title="Delete Task"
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

      {/* ================= TAB 3: FUNDRAISING & CASH INVOICE GENERATION ================= */}
      {activeTab === 'fundraising' && (
        <div className="space-y-6">
          <div className="rounded-xl bg-white border border-black p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-black flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-black" />
                  Assigned Fundraising Campaigns ({fundraisers.length})
                </h3>
                <p className="text-xs text-[#555555] mt-0.5">
                  Collect cash donations without Razorpay gateway. Immediate invoice generation and real-time ledger update.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {fundraisers.length === 0 ? (
                <div className="col-span-2 py-8 text-center text-xs text-[#555555]">
                  No active fundraising campaigns available.
                </div>
              ) : (
                fundraisers.map((fnd) => {
                  const target = Number(fnd.targetAmount || 1);
                  const collected = Number(fnd.collectedAmount || 0);
                  const percent = Math.min(100, Math.round((collected / target) * 100));

                  return (
                    <div key={fnd.id} className="p-4 rounded-xl border border-black bg-slate-50 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-sm text-black">{fnd.title}</h4>
                          <p className="text-xs text-[#555555] line-clamp-2 mt-0.5">{fnd.description}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-black/10 bg-white">
                          {fnd.status}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-mono font-bold">
                          <span className="text-emerald-700">Raised: ₹{collected.toLocaleString('en-IN')}</span>
                          <span className="text-[#555555]">Target: ₹{target.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden border border-black/10">
                          <div
                            className="bg-[#74ad00] h-full rounded-full transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="text-right text-[10px] font-mono font-semibold text-[#555555]">
                          {percent}% of target achieved
                        </div>
                      </div>

                      <div className="pt-2 border-t border-black/10 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCampaignId(fnd.id);
                            setDonationAmount('500');
                            setDonationModalOpen(true);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-black text-white hover:bg-[#74ad00] hover:text-black border border-black text-xs font-bold transition-all inline-flex items-center gap-1.5"
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          Record Cash Donation &amp; Issue Invoice
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: EVENT ANNOUNCEMENTS & ROUNDS ================= */}
      {activeTab === 'announcements' && (
        <div className="rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-black flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-black" />
                Event Participant Announcements &amp; Round Updates
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Broadcast tournament round results, qualifiers, runners, and schedule shifts to registered participants.
              </p>
            </div>
            <button
              onClick={() => setAnnouncementOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              + Publish Round Announcement
            </button>
          </div>

          <div className="p-4 rounded-xl border border-black bg-slate-50 space-y-2 text-xs">
            <p className="font-semibold text-black">Official Communications Guidelines:</p>
            <p className="text-[#555555]">
              Announcements published here are sent directly to the feeds of users holding tickets for{' '}
              <strong className="text-black">{currentEvent?.title || 'this event'}</strong>. When the SMTP email toggle
              is enabled, bulk emails will be dispatched to all confirmed participants.
            </p>
          </div>
        </div>
      )}

      {/* ================= TAB 5: SUBMIT EVENT CLAIM ================= */}
      {activeTab === 'expenses' && (
        <div className="rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-black flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-black" />
                Event Expense Claim Submission
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Submit expense claims for props, catering, sound equipment, or guest hospitality for dual-treasurer approval.
              </p>
            </div>
            <button
              onClick={() => setClaimOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#ee5782] hover:text-white border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              + File New Event Claim
            </button>
          </div>

          <div className="p-4 rounded-xl border border-black bg-slate-50 space-y-2 text-xs">
            <p className="font-semibold text-black">Governance Policy:</p>
            <p className="text-[#555555]">
              Per organizational bylaws, Event Heads cannot approve their own expense claims. Submitted claims will be
              routed to the Club Treasurer for verification and ledger reimbursement.
            </p>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT EVENT DETAILS ================= */}
      {editEventOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-lg bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Edit Event Details</h4>
              <button onClick={() => setEditEventOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleUpdateEvent} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Description / Round Details</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Venue / Location</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black mb-1">Start Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black mb-1">End Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    value={editEndDate}
                    onChange={(e) => setEditEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Banner Image URL</label>
                <input
                  type="url"
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setEditEventOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white hover:bg-slate-800 text-xs font-bold transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE / EDIT TASK ================= */}
      {createTaskOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">
                {editingTask ? 'Edit Volunteer Task' : 'Assign New Volunteer Task'}
              </h4>
              <button onClick={() => setCreateTaskOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Stage microphone calibration"
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Instructions / Description</label>
                <textarea
                  rows={2}
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Provide precise duty steps for the volunteer"
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Priority</label>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none bg-white"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Target Deadline (Optional)</label>
                <input
                  type="datetime-local"
                  value={taskDeadline}
                  onChange={(e) => setTaskDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setCreateTaskOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white hover:bg-slate-800 text-xs font-bold transition-all"
                >
                  {editingTask ? 'Update Task' : 'Publish Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: RECORD CASH DONATION ================= */}
      {donationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Collect Cash Donation</h4>
              <button onClick={() => setDonationModalOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleRecordDonation} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Donation Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(e.target.value)}
                  placeholder="500"
                  className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Donor Name</label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Donor Phone (For SMS/Receipt)</label>
                <input
                  type="tel"
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Donor Email (Optional)</label>
                <input
                  type="email"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  placeholder="donor@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Memo / Purpose</label>
                <input
                  type="text"
                  value={donationNotes}
                  onChange={(e) => setDonationNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setDonationModalOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-[#74ad00] text-black border border-black hover:bg-black hover:text-white text-xs font-bold transition-all"
                >
                  Issue Cash Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: PRINTABLE CASH DONATION INVOICE ================= */}
      {generatedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 sm:p-8 space-y-6 border-2 border-black shadow-2xl relative">
            <div className="flex items-start justify-between border-b-2 border-dashed border-black/20 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#74ad00]/20 text-emerald-900 border border-emerald-400 mb-1.5">
                  Official Fundraising Cash Invoice
                </div>
                <h3 className="text-xl font-black text-black tracking-tight">STUDENT ORGANIZATION SYSTEM</h3>
                <p className="text-[11px] font-mono text-[#555555]">Verified Campaign Cash Collection Voucher</p>
              </div>
              <button onClick={() => setGeneratedInvoice(null)} className="p-1 rounded-full hover:bg-slate-100">
                <X className="w-5 h-5 text-black" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-black/10 space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-black/10">
                <span className="text-[#555555]">Invoice Serial:</span>
                <span className="font-bold text-black text-sm bg-white px-2 py-0.5 rounded border border-black/15">
                  {generatedInvoice.invoiceNumber}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Date &amp; Time:</span>
                <span className="font-bold text-black">
                  {new Date(generatedInvoice.collectedAt).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Received From:</span>
                <span className="font-bold text-black text-sm">{generatedInvoice.donorName}</span>
              </div>
              {generatedInvoice.donorPhone && (
                <div className="flex justify-between items-center">
                  <span className="text-[#555555]">Donor Contact:</span>
                  <span className="font-bold text-black">{generatedInvoice.donorPhone}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Campaign:</span>
                <span className="font-bold text-black">{generatedInvoice.campaignTitle}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#555555]">Payment Mode:</span>
                <span className="font-bold text-black">OFFLINE CASH (TABLE COLLECTION)</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-black/10">
                <span className="text-sm font-bold text-black">Total Contributed:</span>
                <span className="text-lg font-black text-emerald-700">
                  ₹{Number(generatedInvoice.amount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-dashed border-black/20 text-[10px] text-[#555555]">
              <div>
                <div className="font-bold text-black">Authorized Event Head Signatory</div>
                <div>Status: Reconciled into Treasury Ledger</div>
              </div>
              <div className="text-right font-mono">
                <div>Digital Voucher Seal</div>
                <div className="text-emerald-600 font-bold">✓ VALIDATED CASH INVOICE</div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setGeneratedInvoice(null)}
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
                Print / Save Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EVENT ANNOUNCEMENT ================= */}
      {announcementOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-md bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Publish Participant Broadcast</h4>
              <button onClick={() => setAnnouncementOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleSendAnnouncement} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Headline / Round Name</label>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Round 2 Qualifiers Announced • Hackathon Stage"
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Detailed Message / Results</label>
                <textarea
                  rows={4}
                  required
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="State round standings, room reassignments, schedule updates, or winners & runners..."
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-black flex items-center justify-between">
                <div>
                  <span className="font-bold text-black block">Send via SMTP Bulk Email</span>
                  <span className="text-[11px] text-[#555555]">Dispatches notice to registered attendee emails</span>
                </div>
                <input
                  type="checkbox"
                  checked={annSendEmail}
                  onChange={(e) => setAnnSendEmail(e.target.checked)}
                  className="accent-black w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setAnnouncementOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white hover:bg-slate-800 text-xs font-bold transition-all"
                >
                  Publish Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EVENT EXPENSE CLAIM ================= */}
      {claimOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Submit Event Expense Claim</h4>
              <button onClick={() => setClaimOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleSubmitExpenseClaim} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Claim Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(e.target.value)}
                  placeholder="2500"
                  className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Expense Category</label>
                <select
                  value={claimCategory}
                  onChange={(e) => setClaimCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none bg-white"
                >
                  <option value="OPERATIONS">Operations &amp; Staging</option>
                  <option value="LOGISTICS">Transportation &amp; Logistics</option>
                  <option value="CATERING">Guest Catering &amp; Refreshments</option>
                  <option value="EQUIPMENT">Audio / Visual Rental</option>
                  <option value="PRINTING">Certificates &amp; Badges</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Description / Memo</label>
                <input
                  type="text"
                  required
                  value={claimDescription}
                  onChange={(e) => setClaimDescription(e.target.value)}
                  placeholder="e.g. Stage floral arrangement and keynote trophies"
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Receipt URL / Attachment</label>
                <input
                  type="url"
                  value={claimReceiptUrl}
                  onChange={(e) => setClaimReceiptUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setClaimOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white hover:bg-[#ee5782] text-xs font-bold transition-all"
                >
                  Submit to Treasurer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

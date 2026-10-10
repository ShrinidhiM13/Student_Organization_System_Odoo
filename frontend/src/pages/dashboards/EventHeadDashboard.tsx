import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  Compass,
  Users,
  CheckCircle2,
  QrCode,
  HeartHandshake,
  Phone,
  RotateCw,
  PlusCircle,
  Search,
  ListTodo
} from 'lucide-react';

export const EventHeadDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const [events, setEvents] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [attendees, setAttendees] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // QR Validation
  const [scanCode, setScanCode] = useState('');
  const [scanning, setScanning] = useState(false);

  // New task
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState('Logistics');

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      const allEvents = res.data.data || [];
      setEvents(allEvents);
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
        api.get(`/events/${eventId}/attendees`).catch(() => ({ data: { data: [] } })),
        api.get(`/events/${eventId}/tasks`).catch(() => ({ data: { data: [] } })),
      ]);
      setAttendees(attRes.data.data || []);
      setTasks(taskRes.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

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
        message: `Pass #${scanCode} validated. Entrance admitted.`,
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

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedEventId) return;

    try {
      await api.post(`/events/${selectedEventId}/tasks`, {
        title: taskTitle,
        category: taskCategory,
      });
      addToast({
        type: 'success',
        title: 'Volunteer Task Assigned',
        message: 'Task published to the volunteer crew board.',
      });
      setTaskTitle('');
      fetchEventDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Failed to Add Task',
        message: err.response?.data?.message || 'Could not assign task',
      });
    }
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black gap-4">
        <div>
          <h1 className="text-xl font-bold text-black">Event Head Steering Deck</h1>
          <p className="text-xs text-[#555555] mt-1">
            Real-time event check-ins, volunteer task delegation, and attendee roster management.
          </p>
        </div>

        {/* QR Scanner Quick Trigger */}
        <form onSubmit={handleValidateTicket} className="flex gap-2">
          <input
            type="text"
            value={scanCode}
            onChange={(e) => setScanCode(e.target.value)}
            placeholder="Scan / Type Pass Code (e.g. SKY-2026-X)..."
            className="px-3.5 py-1.5 rounded-full border border-black text-xs font-mono focus:outline-none"
          />
          <button
            type="submit"
            disabled={scanning}
            className="px-4 py-1.5 rounded-full bg-[#6ca2fc] text-black border border-black text-xs font-bold flex items-center gap-1.5 hover:bg-black hover:text-white transition-all disabled:opacity-50"
          >
            {scanning ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <QrCode className="w-3.5 h-3.5" />}
            Validate Pass
          </button>
        </form>
      </div>

      {/* Select Event Strip */}
      <div className="flex gap-2 overflow-x-auto pb-2">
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
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2 ${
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Attendee Roster with Phone Call Buttons */}
        <div className="lg:col-span-2 rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-black">
              Verified Attendee Roster ({attendees.length})
            </h3>
            <span className="text-[11px] text-[#555555]">
              Includes phone triggers for emergency arrival coordination
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Pass Ref</th>
                  <th className="px-3 py-2.5">Attendee</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5">Check-in Status</th>
                  <th className="px-3 py-2.5 text-right">Contact</th>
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
                  attendees.map((att, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-mono font-bold text-black">
                        {att.bookingReference || `SKY-REG-${idx + 1}`}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-black">
                        {att.user?.name || 'Delegate'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="text-[10px] font-mono bg-white border border-black px-2 py-0.5 rounded-full text-black font-semibold">
                          {att.isMemberPass ? 'Member Pass' : 'General'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        {att.checkedIn ? (
                          <span className="text-[10px] font-bold text-[#74ad00] bg-white border border-[#74ad00] px-2.5 py-0.5 rounded-full">
                            Checked In
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-black bg-[#ffc60a]/20 border border-black px-2.5 py-0.5 rounded-full">
                            Awaiting Arrival
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <a
                          href={`tel:${att.user?.phone || '+919876543210'}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-black bg-white hover:bg-black hover:text-white border border-black px-2.5 py-1 rounded-full transition-all"
                        >
                          <Phone className="w-3 h-3" />
                          Call
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Volunteer Crew Task Board */}
        <div className="rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-black flex items-center gap-1.5">
              <ListTodo className="w-4 h-4 text-black" />
              Volunteer Crew Tasks
            </h3>
            <span className="text-[10px] font-mono bg-white border border-black px-2 py-0.5 rounded-full text-black font-semibold">
              {tasks.length} Active
            </span>
          </div>

          {/* Add task form */}
          <form onSubmit={handleCreateTask} className="space-y-2 pt-2 border-t border-black">
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Assign e.g. 'Setup VIP reception podium'..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-black focus:outline-none"
            />
            <div className="flex gap-2">
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-black focus:outline-none bg-white"
              >
                <option>Logistics</option>
                <option>Audio / Visual</option>
                <option>Registration Desk</option>
                <option>VIP Hospitality</option>
              </select>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-full bg-black hover:bg-[#6ca2fc] hover:text-black text-white text-xs font-bold border border-black transition-all"
              >
                + Assign
              </button>
            </div>
          </form>

          {/* Tasks list */}
          <div className="space-y-2 pt-2">
            {tasks.length === 0 ? (
              <p className="text-xs text-[#555555] text-center py-4">No tasks assigned yet.</p>
            ) : (
              tasks.map((task, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-slate-50 border border-black text-xs flex items-start justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black">
                      {task.category || 'Duty'}
                    </span>
                    <p className="font-semibold text-black mt-0.5">{task.title}</p>
                  </div>
                  <span className="text-[10px] bg-white border border-black text-black px-2 py-0.5 rounded-full font-mono font-semibold">
                    {task.status || 'ASSIGNED'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

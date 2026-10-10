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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-campus-border gap-4">
        <div>
          <h1 className="text-xl font-bold text-campus-slate">Event Head Steering Deck</h1>
          <p className="text-xs text-slate-500 mt-1">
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
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-campus-blue"
          />
          <button
            type="submit"
            disabled={scanning}
            className="px-3 py-1.5 rounded-lg bg-campus-blue text-white text-xs font-bold flex items-center gap-1.5 shadow-sm hover:bg-campus-blue-hover"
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
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors border flex items-center gap-2 ${
                selectedEventId === ev.id
                  ? 'bg-campus-blue text-white border-campus-blue shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span>{ev.title}</span>
              {isAssigned && (
                <span className="text-[10px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-full font-bold">
                  Assigned Head
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Attendee Roster with Phone Call Buttons */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-campus-border shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Verified Attendee Roster ({attendees.length})
            </h3>
            <span className="text-[11px] text-slate-400">
              Includes phone triggers for emergency arrival coordination
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-semibold uppercase text-[10px]">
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
                    <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                      No registered attendees for this session yet.
                    </td>
                  </tr>
                ) : (
                  attendees.map((att, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="px-3 py-2.5 font-mono font-bold text-campus-blue">
                        {att.bookingReference || `SKY-REG-${idx + 1}`}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-900">
                        {att.user?.name || 'Delegate'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                          {att.isMemberPass ? 'Member Pass' : 'General'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        {att.checkedIn ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            Checked In
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                            Awaiting Arrival
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <a
                          href={`tel:+919876543210`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-campus-blue bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg transition-colors"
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
        <div className="rounded-2xl bg-white border border-campus-border shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <ListTodo className="w-4 h-4 text-campus-blue" />
              Volunteer Crew Tasks
            </h3>
            <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700">
              {tasks.length} Active
            </span>
          </div>

          {/* Add task form */}
          <form onSubmit={handleCreateTask} className="space-y-2 pt-2 border-t border-slate-100">
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Assign e.g. 'Setup VIP reception podium'..."
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-campus-blue"
            />
            <div className="flex gap-2">
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-campus-blue"
              >
                <option>Logistics</option>
                <option>Audio / Visual</option>
                <option>Registration Desk</option>
                <option>VIP Hospitality</option>
              </select>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
              >
                + Assign
              </button>
            </div>
          </form>

          {/* Tasks list */}
          <div className="space-y-2 pt-2">
            {tasks.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No tasks assigned yet.</p>
            ) : (
              tasks.map((task, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-campus-blue">
                      {task.category || 'Duty'}
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5">{task.title}</p>
                  </div>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono">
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

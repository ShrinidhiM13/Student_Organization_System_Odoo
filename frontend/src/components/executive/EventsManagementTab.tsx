import React, { useState } from 'react';
import { PlusCircle, Calendar, KeyRound, X, RotateCw } from 'lucide-react';
import { api } from '../../lib/api';
import { useUIStore } from '../../stores/uiStore';
import { ImageUpload } from '../common/ImageUpload';
import {
  useEventsListQuery,
  useUsersRosterQuery,
  useInvalidateExecutiveQueries,
} from '../../queries/executiveQueries';

interface EventsManagementTabProps {
  isPresident: boolean;
}

export const EventsManagementTab: React.FC<EventsManagementTabProps> = ({ isPresident }) => {
  const { addToast } = useUIStore();
  const invalidate = useInvalidateExecutiveQueries();

  const { data: eventsList = [], isLoading, isFetching, refetch } = useEventsListQuery();
  const { data: usersList = [] } = useUsersRosterQuery(isPresident);

  // Modal States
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
  const [submittingEvent, setSubmittingEvent] = useState(false);

  const [assignHeadOpen, setAssignHeadOpen] = useState(false);
  const [headEventId, setHeadEventId] = useState('');
  const [headTargetUserId, setHeadTargetUserId] = useState('');
  const [submittingHead, setSubmittingHead] = useState(false);

  const handleOpenAssignHead = (eventId: string) => {
    setHeadEventId(eventId);
    setHeadTargetUserId('');
    setAssignHeadOpen(true);
  };

  const handleCreateEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventStartDate || !eventEndDate) return;
    setSubmittingEvent(true);
    try {
      await api.post('/events', {
        title: eventTitle.trim(),
        description: eventDescription.trim(),
        imageUrl: eventImageUrl || undefined,
        location: eventLocation.trim(),
        startDate: new Date(eventStartDate),
        endDate: new Date(eventEndDate),
        accessType: eventAccessType,
        ticketPrice: parseFloat(eventTicketPrice) || 0,
        totalCapacity: parseInt(eventCapacity, 10) || 100,
        maxVolunteers: parseInt(eventMaxVolunteers, 10) || 10,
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
      setEventStartDate('');
      setEventEndDate('');
      setEventHeadUserId('');
      invalidate.invalidateEvents();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Creation Failed',
        message: err.response?.data?.message || 'Could not publish event',
      });
    } finally {
      setSubmittingEvent(false);
    }
  };

  const handleAssignHeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headEventId || !headTargetUserId) return;
    setSubmittingHead(true);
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
      invalidate.invalidateEvents();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        message: err.response?.data?.message || 'Could not assign event head',
      });
    } finally {
      setSubmittingHead(false);
    }
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-black space-y-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-black flex items-center gap-2">
            <Calendar className="w-5 h-5 text-black" />
            Event Operations &amp; Head Assignments
          </h3>
          <p className="text-xs text-[#555555] mt-0.5">
            Create collegiate events, set ticket pricing &amp; capacity, and appoint Event Heads.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {isPresident && (
            <button
              onClick={() => setCreateEventOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              + Create New Event
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
            <tr>
              <th className="px-3 py-2.5">Event Title &amp; Venue</th>
              <th className="px-3 py-2.5">Schedule</th>
              <th className="px-3 py-2.5">Capacity &amp; Pass</th>
              <th className="px-3 py-2.5">Access Scope</th>
              <th className="px-3 py-2.5">Assigned Head</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                  Loading collegiate events...
                </td>
              </tr>
            ) : eventsList.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#555555] text-xs">
                  No events currently created. Click &quot;+ Create New Event&quot; to publish one.
                </td>
              </tr>
            ) : (
              eventsList.map((ev: any) => (
                <tr key={ev.id} className="hover:bg-slate-50">
                  <td className="px-3 py-3">
                    <div className="font-bold text-black">{ev.title}</div>
                    <div className="text-[11px] text-[#555555]">{ev.location || 'Campus Auditorium'}</div>
                  </td>
                  <td className="px-3 py-3 text-[11px] font-mono text-black">
                    <div>{new Date(ev.startDate).toLocaleDateString('en-IN')}</div>
                    <div className="text-[#555555]">
                      {new Date(ev.startDate).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-mono font-bold text-black">
                      {Number(ev.ticketPrice) === 0 ? 'Free' : `₹${ev.ticketPrice}`}
                    </div>
                    <div className="text-[11px] text-[#555555]">
                      Cap: {ev.totalCapacity || 'Unlimited'} seats
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        ev.accessType === 'MEMBERS_ONLY'
                          ? 'bg-[#ffc60a]/20 text-black border-black'
                          : 'bg-[#6ca2fc]/20 text-black border-black'
                      }`}
                    >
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
                      onClick={() => handleOpenAssignHead(ev.id)}
                      className="px-3 py-1 rounded-full border border-black hover:bg-black hover:text-white text-[11px] font-bold transition-all shadow-xs"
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
                  placeholder="e.g. Skyline Hackathon &amp; Pitch Arena 2026"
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
                  <label className="block font-semibold text-black mb-1">Start Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventStartDate}
                    onChange={(e) => setEventStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black mb-1">End Date &amp; Time</label>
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
                  {usersList.map((u: any) => (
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
                  disabled={submittingEvent}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all disabled:opacity-50"
                >
                  {submittingEvent ? 'Publishing...' : 'Publish Event'}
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
                  {eventsList.map((ev: any) => (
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
                  {usersList.map((u: any) => (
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
                  disabled={submittingHead}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#74ad00] hover:text-black transition-all disabled:opacity-50"
                >
                  {submittingHead ? 'Appointing...' : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

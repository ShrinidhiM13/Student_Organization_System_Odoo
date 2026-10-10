"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import { EventItem } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import {
  Calendar,
  Ticket,
  Sparkles,
  Users,
  Plus,
  CheckCircle2,
  MapPin,
  Clock,
  Edit,
  Trash2,
  X,
  QrCode,
  AlertTriangle,
  UserCheck,
} from "lucide-react";

export default function AppEventsManagementPage() {
  const { currentRole } = useAuth();
  const [events, setEvents] = useState<EventItem[]>(MOCK_EVENTS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Role permissions
  const canManageEvents = ["ADMIN", "PRESIDENT", "EVENT_MANAGER"].includes(currentRole);
  const canCheckIn = ["ADMIN", "PRESIDENT", "EVENT_MANAGER", "VOLUNTEER"].includes(currentRole);

  // CRUD Modals State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);

  // Member Action State
  const [myRsvps, setMyRsvps] = useState<string[]>(["evt-gala-2026"]);
  const [checkedInEvents, setCheckedInEvents] = useState<string[]>([]);

  // Form State for Create / Edit
  const [formData, setFormData] = useState({
    title: "",
    category: "Workshop" as EventItem["category"],
    venue: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    totalCapacity: 100,
    generalPrice: 0,
    memberPrice: 0,
    coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    description: "",
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      category: "Workshop",
      venue: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date().toISOString().split("T")[0],
      totalCapacity: 100,
      generalPrice: 0,
      memberPrice: 0,
      coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
      description: "",
    });
  };

  // CREATE Event
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.venue.trim()) return;

    const newEvent: EventItem = {
      id: `evt-${Date.now()}`,
      title: formData.title.trim(),
      slug: formData.title.toLowerCase().replace(/\s+/g, "-"),
      description: formData.description || "Student organization campus event.",
      category: formData.category,
      coverImage: formData.coverImage,
      startDate: formData.startDate,
      endDate: formData.endDate,
      venue: formData.venue.trim(),
      isVirtual: false,
      status: "UPCOMING",
      totalCapacity: Number(formData.totalCapacity),
      totalSold: 0,
      ticketTiers: [
        {
          id: `tier-gen-${Date.now()}`,
          name: "General Admission",
          price: Number(formData.generalPrice),
          memberPrice: Number(formData.memberPrice),
          capacity: Number(formData.totalCapacity),
          soldCount: 0,
        },
      ],
      waitlistEnabled: true,
      maxWaitlistCapacity: Math.round(Number(formData.totalCapacity) * 0.2),
      currentWaitlistCount: 0,
      organizer: "Skyline Student Council",
      isPublished: true,
      isArchived: false,
    };

    setEvents([newEvent, ...events]);
    setIsCreateOpen(false);
    resetForm();
    showToast(`Event "${newEvent.title}" successfully created!`);
  };

  // EDIT Event
  const openEditModal = (evt: EventItem) => {
    setEditingEvent(evt);
    setFormData({
      title: evt.title,
      category: evt.category,
      venue: evt.venue,
      startDate: evt.startDate.split("T")[0],
      endDate: evt.endDate.split("T")[0],
      totalCapacity: evt.totalCapacity,
      generalPrice: evt.ticketTiers[0]?.price || 0,
      memberPrice: evt.ticketTiers[0]?.memberPrice || 0,
      coverImage: evt.coverImage,
      description: evt.description,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;

    const updated: EventItem = {
      ...editingEvent,
      title: formData.title.trim(),
      category: formData.category,
      venue: formData.venue.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      totalCapacity: Number(formData.totalCapacity),
      description: formData.description,
      coverImage: formData.coverImage,
      ticketTiers: [
        {
          id: editingEvent.ticketTiers[0]?.id || `tier-${Date.now()}`,
          name: "General Admission",
          price: Number(formData.generalPrice),
          memberPrice: Number(formData.memberPrice),
          capacity: Number(formData.totalCapacity),
          soldCount: editingEvent.ticketTiers[0]?.soldCount || 0,
        },
      ],
    };

    setEvents(events.map((e) => (e.id === updated.id ? updated : e)));
    setEditingEvent(null);
    resetForm();
    showToast(`Event "${updated.title}" successfully updated!`);
  };

  // DELETE Event
  const handleDeleteConfirm = () => {
    if (!eventToDelete) return;
    setEvents(events.filter((e) => e.id !== eventToDelete.id));
    showToast(`Event "${eventToDelete.title}" deleted.`);
    setEventToDelete(null);
  };

  // RSVP / Cancel RSVP (Member CRUD)
  const handleToggleRsvp = (eventId: string, title: string) => {
    if (myRsvps.includes(eventId)) {
      setMyRsvps(myRsvps.filter((id) => id !== eventId));
      showToast(`Cancelled RSVP for "${title}".`);
    } else {
      setMyRsvps([...myRsvps, eventId]);
      showToast(`Successfully RSVP'd for "${title}"! Mobile ticket generated.`);
    }
  };

  // Volunteer Door Check-in
  const handleCheckInToggle = (eventId: string, title: string) => {
    if (checkedInEvents.includes(eventId)) {
      setCheckedInEvents(checkedInEvents.filter((id) => id !== eventId));
      showToast(`Check-in status cleared for "${title}".`);
    } else {
      setCheckedInEvents([...checkedInEvents, eventId]);
      showToast(`Attendee verified & checked in at door for "${title}".`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header with Role Controls */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-900">
              Core Module
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Ticketing & Capacity
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0073E6] border border-blue-200">
              Role: {currentRole}
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Events & Ticketing Operations
          </h1>
          <p className="text-xs text-slate-600">
            {canManageEvents
              ? "Full CRUD authorized: Add new events, edit pricing tiers, monitor capacity, and manage door entry."
              : "Browse campus events, manage your RSVPs, and check in at venue entrances."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {canManageEvents && (
            <button
              onClick={() => {
                resetForm();
                setIsCreateOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#0073E6] hover:bg-[#005bb5] text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all transform active:scale-95 shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Event</span>
            </button>
          )}

          <Link
            href="/app/seat-rescue"
            className="px-4 py-2.5 rounded-xl bg-[#102B4C] hover:bg-[#071629] text-[#D8F36A] text-xs font-extrabold shadow-md flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#D8F36A]" />
            <span>Seat Rescue Queue →</span>
          </Link>
        </div>
      </div>

      {/* Events Cards Grid with CRUD Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((evt) => {
          const isSoldOut = evt.status === "SOLD_OUT";
          const hasRsvp = myRsvps.includes(evt.id);
          const isCheckedIn = checkedInEvents.includes(evt.id);

          return (
            <div
              key={evt.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <div className="h-44 w-full relative bg-slate-100">
                  <img
                    src={evt.coverImage}
                    alt={evt.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#102B4C] text-[#D8F36A]">
                      {evt.category}
                    </span>
                    {isSoldOut && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-600 text-white flex items-center gap-1 shadow-xs">
                        <Sparkles className="w-3 h-3 text-[#D8F36A]" />
                        <span>Sold Out</span>
                      </span>
                    )}
                    {hasRsvp && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-600 text-white flex items-center gap-1 shadow-xs">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>My Ticket</span>
                      </span>
                    )}
                  </div>

                  {/* Top Right CRUD Action Buttons for Authorized Roles */}
                  {canManageEvents && (
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(evt)}
                        className="p-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-700 hover:text-[#0073E6] shadow-sm transition-all text-xs font-bold flex items-center gap-1"
                        title="Edit Event"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span className="text-[10px]">Edit</span>
                      </button>
                      <button
                        onClick={() => setEventToDelete(evt)}
                        className="p-1.5 rounded-xl bg-white/95 hover:bg-white text-rose-600 shadow-sm transition-all text-xs font-bold flex items-center gap-1"
                        title="Delete Event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="text-[10px]">Delete</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-[#102B4C] leading-snug">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{formatDate(evt.startDate)} • {evt.venue}</span>
                    </p>
                  </div>

                  {/* Capacity Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">Tickets Booked</span>
                      <span className="text-slate-900">
                        {evt.totalSold} / {evt.totalCapacity} ({Math.round((evt.totalSold / evt.totalCapacity) * 100)}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isSoldOut ? "bg-red-500" : "bg-[#0073E6]"
                        }`}
                        style={{
                          width: `${Math.min(100, Math.round((evt.totalSold / evt.totalCapacity) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Ticket Tiers Grid */}
                  {evt.ticketTiers.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {evt.ticketTiers.map((tier) => (
                        <div
                          key={tier.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                        >
                          <p className="font-bold text-slate-800">{tier.name}</p>
                          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                            General: {formatCurrency(tier.price)} • Member: {formatCurrency(tier.memberPrice)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Strip with Role-Based Controls */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 text-xs flex-wrap">
                <div className="flex items-center gap-2">
                  {/* RSVP / Ticket Action for Members */}
                  {!isSoldOut && (
                    <button
                      onClick={() => handleToggleRsvp(evt.id, evt.title)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 ${
                        hasRsvp
                          ? "bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-800"
                          : "bg-[#0073E6] text-white hover:bg-[#005bb5]"
                      }`}
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>{hasRsvp ? "Ticket Booked (Cancel)" : "RSVP / Get Pass"}</span>
                    </button>
                  )}

                  {/* Door Check-In Action for Volunteers / Managers */}
                  {canCheckIn && (
                    <button
                      onClick={() => handleCheckInToggle(evt.id, evt.title)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 ${
                        isCheckedIn
                          ? "bg-purple-100 text-purple-800"
                          : "bg-slate-200 text-slate-800 hover:bg-slate-300"
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                      <span>{isCheckedIn ? "Checked In at Door" : "Door Check-in"}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {isSoldOut && (
                    <Link
                      href="/app/seat-rescue"
                      className="font-bold text-[#0073E6] hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Seat Rescue Queue →</span>
                    </Link>
                  )}

                  <Link
                    href={`/events/${evt.id}`}
                    target="_blank"
                    className="font-bold text-slate-600 hover:text-slate-900 underline"
                  >
                    Public View
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE EVENT MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-black text-[#102B4C] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#0073E6]" />
                <span>Create New Campus Event</span>
              </h2>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. AI Hackathon 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  >
                    <option value="Workshop">Workshop</option>
                    <option value="Competition">Competition / Hackathon</option>
                    <option value="Social">Social</option>
                    <option value="Gala">Gala</option>
                    <option value="Academic">Academic</option>
                    <option value="Fundraiser">Fundraiser</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Capacity</label>
                  <input
                    type="number"
                    min="10"
                    required
                    value={formData.totalCapacity}
                    onChange={(e) => setFormData({ ...formData, totalCapacity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Venue Location *</label>
                <input
                  type="text"
                  required
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  placeholder="e.g. Campus Auditorium / Hall 302"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">General Ticket (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.generalPrice}
                    onChange={(e) => setFormData({ ...formData, generalPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Member Ticket (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.memberPrice}
                    onChange={(e) => setFormData({ ...formData, memberPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Event details, schedule, requirements..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0073E6] text-white text-xs font-bold hover:bg-[#005bb5] shadow-md shadow-blue-500/20"
                >
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT EVENT MODAL */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-black text-[#102B4C] flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#0073E6]" />
                <span>Edit Event Details</span>
              </h2>
              <button
                onClick={() => setEditingEvent(null)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  >
                    <option value="Workshop">Workshop</option>
                    <option value="Competition">Competition / Hackathon</option>
                    <option value="Social">Social</option>
                    <option value="Gala">Gala</option>
                    <option value="Academic">Academic</option>
                    <option value="Fundraiser">Fundraiser</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Capacity</label>
                  <input
                    type="number"
                    min="10"
                    required
                    value={formData.totalCapacity}
                    onChange={(e) => setFormData({ ...formData, totalCapacity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Venue Location *</label>
                <input
                  type="text"
                  required
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">General Ticket (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.generalPrice}
                    onChange={(e) => setFormData({ ...formData, generalPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Member Ticket (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.memberPrice}
                    onChange={(e) => setFormData({ ...formData, memberPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0073E6] text-white text-xs font-bold hover:bg-[#005bb5] shadow-md shadow-blue-500/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {eventToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Delete Event?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to remove <span className="font-bold text-slate-800">"{eventToDelete.title}"</span>? This will cancel all existing ticket passes.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setEventToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

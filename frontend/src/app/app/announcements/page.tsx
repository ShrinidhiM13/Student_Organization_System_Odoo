"use client";

import React, { useState } from "react";
import {
  MOCK_ANNOUNCEMENTS,
  Announcement,
} from "@/lib/mocks/announcements.mock";
import {
  Megaphone,
  Send,
  Mail,
  Users,
  CheckCircle2,
  AlertTriangle,
  Pin,
  Search,
  Filter,
  PlusCircle,
  X,
  Eye,
  BarChart2,
  Clock,
  Sparkles,
  Shield,
  Layers,
  Edit,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/lib/context/AuthContext";

export default function AnnouncementsPage() {
  const { user, currentRole } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>(MOCK_ANNOUNCEMENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAudience, setSelectedAudience] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [dispatchAlert, setDispatchAlert] = useState<string | null>(null);

  // Role permissions
  const canManageAnnouncements = ["ADMIN", "PRESIDENT", "SECRETARY"].includes(currentRole);

  // CRUD State for Edit & Delete
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null);

  // Composer Form
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newAudience, setNewAudience] = useState<Announcement["audience"]>("ALL_STUDENTS");
  const [newChannel, setNewChannel] = useState<Announcement["channel"]>("EMAIL_AND_PORTAL");
  const [newPriority, setNewPriority] = useState<Announcement["priority"]>("GENERAL");
  const [newTags, setNewTags] = useState("");
  const [isPinned, setIsPinned] = useState(false);

  // Edit Form State
  const [editFormData, setEditFormData] = useState({
    title: "",
    content: "",
    audience: "ALL_STUDENTS" as Announcement["audience"],
    channel: "EMAIL_AND_PORTAL" as Announcement["channel"],
    priority: "GENERAL" as Announcement["priority"],
    tags: "",
    isPinned: false,
  });

  const togglePin = (id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isPinned: !a.isPinned } : a))
    );
  };

  // Filtered
  const filtered = announcements.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesAudience =
      selectedAudience === "ALL" || item.audience === selectedAudience;

    const matchesPriority =
      selectedPriority === "ALL" || item.priority === selectedPriority;

    return matchesSearch && matchesAudience && matchesPriority;
  });

  // CREATE Announcement
  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const created: Announcement = {
      id: `ANN-${Math.floor(100 + Math.random() * 900)}`,
      title: newTitle.trim(),
      content: newContent.trim(),
      audience: newAudience,
      channel: newChannel,
      priority: newPriority,
      sender: {
        name: user?.name || "Aarav Sharma",
        role: currentRole,
        email: user?.email || "president@skyline.org",
      },
      createdAt: new Date().toISOString(),
      deliveryStats: {
        sentCount: newAudience === "ALL_STUDENTS" ? 1420 : newAudience === "ACTIVE_MEMBERS" ? 385 : 24,
        deliveredCount: newAudience === "ALL_STUDENTS" ? 1410 : newAudience === "ACTIVE_MEMBERS" ? 384 : 24,
        openRatePercent: 0,
      },
      tags: newTags
        ? newTags.split(",").map((t) => t.trim()).filter(Boolean)
        : ["General"],
      isPinned: isPinned,
    };

    setAnnouncements([created, ...announcements]);
    setIsComposerOpen(false);
    setNewTitle("");
    setNewContent("");
    setNewTags("");
    setIsPinned(false);

    setDispatchAlert(
      `Broadcast "${created.title}" successfully queued! Dispatched to ${created.deliveryStats.sentCount} recipients via SMTP.`
    );
    setTimeout(() => setDispatchAlert(null), 4000);
  };

  // OPEN Edit Modal
  const openEditModal = (item: Announcement) => {
    setEditingAnnouncement(item);
    setEditFormData({
      title: item.title,
      content: item.content,
      audience: item.audience,
      channel: item.channel,
      priority: item.priority,
      tags: item.tags.join(", "),
      isPinned: Boolean(item.isPinned),
    });
  };

  // UPDATE Announcement
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnnouncement) return;

    const updated: Announcement = {
      ...editingAnnouncement,
      title: editFormData.title.trim(),
      content: editFormData.content.trim(),
      audience: editFormData.audience,
      channel: editFormData.channel,
      priority: editFormData.priority,
      isPinned: editFormData.isPinned,
      tags: editFormData.tags
        ? editFormData.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : editingAnnouncement.tags,
    };

    setAnnouncements(announcements.map((a) => (a.id === updated.id ? updated : a)));
    setEditingAnnouncement(null);
    setDispatchAlert(`Announcement "${updated.title}" updated.`);
    setTimeout(() => setDispatchAlert(null), 3500);
  };

  // DELETE Announcement
  const handleDeleteConfirm = () => {
    if (!announcementToDelete) return;
    setAnnouncements(announcements.filter((a) => a.id !== announcementToDelete.id));
    setDispatchAlert(`Announcement "${announcementToDelete.title}" deleted.`);
    setTimeout(() => setDispatchAlert(null), 3500);
    setAnnouncementToDelete(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {dispatchAlert && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold flex items-center gap-2 animate-in fade-in shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-[#0073E6] flex-shrink-0" />
          <span>{dispatchAlert}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-[#0073E6]">
              Campus Broadcasting
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Direct Student Email & Notifications
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0073E6] border border-blue-200">
              Role: {currentRole}
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Announcements & Bulletins
          </h1>
          <p className="text-xs text-slate-600">
            {canManageAnnouncements
              ? "Full CRUD authorized: Publish urgent campus-wide notices, target specific cohorts, edit active bulletins, and delete posts."
              : "Read-only view of verified student council broadcasts and university announcements."}
          </p>
        </div>

        {canManageAnnouncements && (
          <button
            onClick={() => setIsComposerOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0073E6] hover:bg-[#005bb5] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all transform active:scale-95 shadow-blue-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Announcement</span>
          </button>
        )}
      </div>

      {/* Analytics Counter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Bulletins
            </span>
            <Megaphone className="w-4 h-4 text-[#0073E6]" />
          </div>
          <div className="text-2xl font-black text-[#102B4C]">{announcements.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Published this semester</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Avg Open Rate
            </span>
            <Eye className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">76.4%</div>
          <p className="text-[11px] text-slate-500 mt-1">Above university benchmark (52%)</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Active Member List
            </span>
            <Users className="w-4 h-4 text-[#FF786B]" />
          </div>
          <div className="text-2xl font-black text-[#102B4C]">385</div>
          <p className="text-[11px] text-slate-500 mt-1">Verified registered students</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bulletins by title, message, or tag..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0073E6] focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={selectedAudience}
            onChange={(e) => setSelectedAudience(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#0073E6]"
          >
            <option value="ALL">All Audiences</option>
            <option value="ALL_STUDENTS">All Students</option>
            <option value="ACTIVE_MEMBERS">Active Members</option>
            <option value="OFFICERS_ONLY">Officers Only</option>
            <option value="VOLUNTEERS">Volunteers</option>
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#0073E6]"
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="IMPORTANT">Important</option>
            <option value="GENERAL">General</option>
          </select>
        </div>
      </div>

      {/* Announcements List with Full CRUD Controls */}
      <div className="space-y-4">
        {filtered.map((item) => {
          const isUrgent = item.priority === "URGENT";
          const isImportant = item.priority === "IMPORTANT";

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-sm transition-all hover:shadow-md ${
                item.isPinned
                  ? "border-[#0073E6] ring-1 ring-[#0073E6]/20 bg-gradient-to-r from-blue-50/20 to-white"
                  : "border-slate-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isUrgent
                        ? "bg-[#FF786B]/15 text-[#FF786B]"
                        : isImportant
                        ? "bg-amber-100 text-amber-800"
                        : "bg-blue-100 text-[#0073E6]"
                    }`}
                  >
                    {item.priority}
                  </span>

                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                    {item.audience.replace("_", " ")}
                  </span>

                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-400" />
                    {item.channel.replace(/_/g, " ")}
                  </span>

                  {item.isPinned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#102B4C] text-[#D8F36A] text-[10px] font-bold">
                      <Pin className="w-3 h-3" />
                      PINNED
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>

                  {/* Pin Action */}
                  <button
                    onClick={() => togglePin(item.id)}
                    className={`p-1.5 rounded-lg border transition-colors ${
                      item.isPinned
                        ? "bg-blue-50 border-blue-200 text-[#0073E6]"
                        : "border-slate-200 text-slate-400 hover:text-slate-700"
                    }`}
                    title={item.isPinned ? "Unpin announcement" : "Pin to top"}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>

                  {/* Edit and Delete Action Buttons for Authorized Roles */}
                  {canManageAnnouncements && (
                    <>
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0073E6] hover:bg-blue-50 transition-colors"
                        title="Edit announcement"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setAnnouncementToDelete(item)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete announcement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <h2 className="text-lg font-black text-[#102B4C] tracking-tight mb-2">
                {item.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                {item.content}
              </p>

              {/* Tags */}
              <div className="flex items-center gap-1.5 flex-wrap mb-4">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Card Footer: Sender & Dispatch Telemetry */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#102B4C] text-[#D8F36A] font-extrabold flex items-center justify-center text-[10px]">
                    {item.sender.name[0]}
                  </div>
                  <div>
                    <span className="font-bold text-[#102B4C]">{item.sender.name}</span>
                    <span className="mx-1 text-slate-300">•</span>
                    <span className="text-[11px] text-slate-500">{item.sender.role}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-[11px]">
                  <div className="flex items-center gap-1">
                    <Send className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.deliveryStats.sentCount} sent</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{item.deliveryStats.deliveredCount} delivered</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE ANNOUNCEMENT MODAL */}
      {isComposerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-[#102B4C] flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#0073E6]" />
                Compose Official Broadcast
              </h2>
              <button
                onClick={() => setIsComposerOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAnnouncement} className="space-y-4 pt-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-700 mb-1">Headline Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Annual General Meeting & Constitutional Vote"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={newAudience}
                    onChange={(e) => setNewAudience(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6]"
                  >
                    <option value="ALL_STUDENTS">All Students (1,420)</option>
                    <option value="ACTIVE_MEMBERS">Active Members (385)</option>
                    <option value="OFFICERS_ONLY">Officers Only (24)</option>
                    <option value="VOLUNTEERS">Volunteers (45)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">Priority Level</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6]"
                  >
                    <option value="GENERAL">General Notice</option>
                    <option value="IMPORTANT">Important</option>
                    <option value="URGENT">Urgent / Alert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">Channel</label>
                  <select
                    value={newChannel}
                    onChange={(e) => setNewChannel(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6]"
                  >
                    <option value="EMAIL_AND_PORTAL">Email + Portal</option>
                    <option value="PORTAL_ONLY">Portal Only</option>
                    <option value="EMAIL_ONLY">Email Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Bulletin Message Content</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Provide complete details, dates, instructions, or hyperlinks..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  placeholder="Elections, Gala, Treasury, Meeting"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pinToggle"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded text-[#0073E6] focus:ring-[#0073E6]"
                />
                <label htmlFor="pinToggle" className="text-xs text-slate-700 cursor-pointer">
                  Pin this announcement to the top of the member portal
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0073E6] text-white hover:bg-[#005bb5] font-bold shadow-sm shadow-blue-500/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  Dispatch Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ANNOUNCEMENT MODAL */}
      {editingAnnouncement && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-[#102B4C] flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#0073E6]" />
                Edit Announcement
              </h2>
              <button
                onClick={() => setEditingAnnouncement(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 pt-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-700 mb-1">Headline Title</label>
                <input
                  type="text"
                  required
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={editFormData.audience}
                    onChange={(e) => setEditFormData({ ...editFormData, audience: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6]"
                  >
                    <option value="ALL_STUDENTS">All Students</option>
                    <option value="ACTIVE_MEMBERS">Active Members</option>
                    <option value="OFFICERS_ONLY">Officers Only</option>
                    <option value="VOLUNTEERS">Volunteers</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">Priority Level</label>
                  <select
                    value={editFormData.priority}
                    onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6]"
                  >
                    <option value="GENERAL">General Notice</option>
                    <option value="IMPORTANT">Important</option>
                    <option value="URGENT">Urgent / Alert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">Channel</label>
                  <select
                    value={editFormData.channel}
                    onChange={(e) => setEditFormData({ ...editFormData, channel: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6]"
                  >
                    <option value="EMAIL_AND_PORTAL">Email + Portal</option>
                    <option value="PORTAL_ONLY">Portal Only</option>
                    <option value="EMAIL_ONLY">Email Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Bulletin Message Content</label>
                <textarea
                  required
                  rows={4}
                  value={editFormData.content}
                  onChange={(e) => setEditFormData({ ...editFormData, content: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={editFormData.tags}
                  onChange={(e) => setEditFormData({ ...editFormData, tags: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editPinToggle"
                  checked={editFormData.isPinned}
                  onChange={(e) => setEditFormData({ ...editFormData, isPinned: e.target.checked })}
                  className="rounded text-[#0073E6] focus:ring-[#0073E6]"
                />
                <label htmlFor="editPinToggle" className="text-xs text-slate-700 cursor-pointer">
                  Pin this announcement to top
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingAnnouncement(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0073E6] text-white hover:bg-[#005bb5] font-bold shadow-sm shadow-blue-500/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {announcementToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Delete Announcement?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete <span className="font-bold text-slate-800">"{announcementToDelete.title}"</span>? This will remove the broadcast from the student portal.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setAnnouncementToDelete(null)}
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

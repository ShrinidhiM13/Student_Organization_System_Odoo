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

  // Composer Form
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newAudience, setNewAudience] = useState<Announcement["audience"]>("ALL_STUDENTS");
  const [newChannel, setNewChannel] = useState<Announcement["channel"]>("EMAIL_AND_PORTAL");
  const [newPriority, setNewPriority] = useState<Announcement["priority"]>("GENERAL");
  const [newTags, setNewTags] = useState("");
  const [isPinned, setIsPinned] = useState(false);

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
        name: user?.name || "Marcus Thorne",
        role: currentRole,
        email: user?.email || "marcus.thorne@skyline.org",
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
    setTimeout(() => setDispatchAlert(null), 5000);
  };

  const togglePin = (id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isPinned: !a.isPinned } : a))
    );
  };

  const totalRecipients = announcements.reduce(
    (sum, a) => sum + a.deliveryStats.sentCount,
    0
  );
  const avgOpenRate = (
    announcements.reduce((sum, a) => sum + a.deliveryStats.openRatePercent, 0) /
    announcements.length
  ).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#102B4C] text-[#D8F36A]">
              Communications
            </span>
            <span className="text-xs font-medium text-slate-500">
              Broadcast System & Mailing Dispatch
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] tracking-tight">
            Announcements & Bulletins
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Publish official organization dispatches, notify members via SMTP mailing lists, and track delivery telemetry.
          </p>
        </div>

        <button
          onClick={() => setIsComposerOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0879E8] text-white hover:bg-[#0768c7] transition-all shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Create Broadcast
        </button>
      </div>

      {/* Dispatch Alert Toast */}
      {dispatchAlert && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-[#102B4C] text-white text-xs font-semibold shadow-lg animate-fade-in border-l-4 border-[#D8F36A]">
          <div className="flex items-center gap-2.5">
            <Send className="w-4 h-4 text-[#D8F36A]" />
            <span>{dispatchAlert}</span>
          </div>
          <button onClick={() => setDispatchAlert(null)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Bulletins
            </span>
            <Megaphone className="w-4 h-4 text-[#0879E8]" />
          </div>
          <div className="text-2xl font-black text-[#102B4C]">{announcements.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">
            {announcements.filter((a) => a.isPinned).length} pinned to member home
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Dispatch Reach
            </span>
            <Mail className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">
            {totalRecipients.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Total emails delivered</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Average Open Rate
            </span>
            <BarChart2 className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-[#102B4C]">{avgOpenRate}%</div>
          <p className="text-[11px] text-slate-500 mt-1">Above campus standard of 45%</p>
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
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0879E8] focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2.5">
          {/* Audience Filter */}
          <select
            value={selectedAudience}
            onChange={(e) => setSelectedAudience(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#0879E8]"
          >
            <option value="ALL">All Audiences</option>
            <option value="ALL_STUDENTS">All Students</option>
            <option value="ACTIVE_MEMBERS">Active Members</option>
            <option value="OFFICERS_ONLY">Officers Only</option>
            <option value="VOLUNTEERS">Volunteers</option>
          </select>

          {/* Priority Filter */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#0879E8]"
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="IMPORTANT">Important</option>
            <option value="GENERAL">General</option>
          </select>
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filtered.map((item) => {
          const isUrgent = item.priority === "URGENT";
          const isImportant = item.priority === "IMPORTANT";

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-sm transition-all hover:shadow-md ${
                item.isPinned
                  ? "border-[#0879E8] ring-1 ring-[#0879E8]/20 bg-gradient-to-r from-blue-50/20 to-white"
                  : "border-slate-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Priority Pill */}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isUrgent
                        ? "bg-[#FF786B]/15 text-[#FF786B]"
                        : isImportant
                        ? "bg-amber-100 text-amber-800"
                        : "bg-blue-100 text-[#0879E8]"
                    }`}
                  >
                    {item.priority}
                  </span>

                  {/* Audience Pill */}
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                    {item.audience.replace("_", " ")}
                  </span>

                  {/* Channel */}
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
                  <button
                    onClick={() => togglePin(item.id)}
                    className={`p-1.5 rounded-lg border transition-colors ${
                      item.isPinned
                        ? "bg-blue-50 border-blue-200 text-[#0879E8]"
                        : "border-slate-200 text-slate-400 hover:text-slate-700"
                    }`}
                    title={item.isPinned ? "Unpin announcement" : "Pin to top"}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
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
                  <div className="flex items-center gap-1 font-bold text-[#0879E8]">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{item.deliveryStats.openRatePercent}% open rate</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <Megaphone className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="font-semibold text-sm text-slate-700">No announcements match your search</p>
            <p className="text-xs text-slate-400 mt-1">Try resetting the filters or create a new bulletin.</p>
          </div>
        )}
      </div>

      {/* Create Announcement Modal */}
      {isComposerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#102B4C] text-white">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#D8F36A]" />
                <h3 className="font-extrabold text-base">Compose Organization Broadcast</h3>
              </div>
              <button
                onClick={() => setIsComposerOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAnnouncement} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-700 mb-1">Headline Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Annual General Meeting & Constitutional Vote"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8] focus:bg-white text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={newAudience}
                    onChange={(e) => setNewAudience(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8]"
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
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8]"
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
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8]"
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
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8] focus:bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  placeholder="Elections, Gala, Treasury, Meeting"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pinToggle"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded text-[#0879E8] focus:ring-[#0879E8]"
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
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0879E8] text-white hover:bg-[#0768c7] font-bold shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  Dispatch Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

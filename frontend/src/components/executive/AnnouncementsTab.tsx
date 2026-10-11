import React, { useState } from 'react';
import { Megaphone, Mail, Send, X, RotateCw } from 'lucide-react';
import { api } from '../../lib/api';
import { useUIStore } from '../../stores/uiStore';
import { useAnnouncementsQuery, useEventsListQuery, useInvalidateExecutiveQueries } from '../../queries/executiveQueries';

export const AnnouncementsTab: React.FC = () => {
  const { addToast } = useUIStore();
  const invalidate = useInvalidateExecutiveQueries();

  const { data: announcements = [], isLoading, isFetching, refetch } = useAnnouncementsQuery();
  const { data: eventsList = [] } = useEventsListQuery();

  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [announcementAudience, setAnnouncementAudience] = useState<
    'ALL' | 'MEMBERS_ONLY' | 'INTERNAL_LEADERSHIP' | 'EVENT_PARTICIPANTS'
  >('ALL');
  const [announcementEventId, setAnnouncementEventId] = useState('');
  const [announcementSendEmail, setAnnouncementSendEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateAnnouncementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementContent.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/content/announcements', {
        title: announcementTitle.trim(),
        content: announcementContent.trim(),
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
      setAnnouncementEventId('');
      setAnnouncementSendEmail(false);
      invalidate.invalidateAnnouncements();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Announcement Failed',
        message: err.response?.data?.message || 'Could not publish announcement',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-black space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-black flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-black" />
            Announcements &amp; Mass Broadcasts
          </h3>
          <p className="text-xs text-[#555555] mt-0.5">
            Publish club updates, internal leadership memos, and trigger bulk SMTP email dispatches.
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
          <button
            onClick={() => setAnnouncementModalOpen(true)}
            className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
          >
            <Megaphone className="w-4 h-4" />
            + New Broadcast / Announcement
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <div className="py-12 text-center text-[#555555] text-xs">Loading announcements feed...</div>
        ) : announcements.length === 0 ? (
          <div className="py-12 text-center text-[#555555] text-xs">
            No announcements published yet. Click above to send your first broadcast.
          </div>
        ) : (
          announcements.map((ann: any) => (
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

      {/* ================= MODAL: NEW ANNOUNCEMENT & BULK EMAIL ================= */}
      {announcementModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-xl p-6 space-y-4 border border-black my-8">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-black" />
                Draft Broadcast &amp; Announcement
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
                  <option value="ALL">ALL (Public Website &amp; Community)</option>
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
                    {eventsList.map((ev: any) => (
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
                  disabled={submitting}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Posting...' : 'Post Broadcast'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

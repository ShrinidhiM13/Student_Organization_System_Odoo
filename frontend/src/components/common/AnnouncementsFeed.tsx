import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { Megaphone, Mail, Calendar, Tag, RotateCw, ShieldCheck, Users } from 'lucide-react';

export const AnnouncementsFeed: React.FC = () => {
  const { user, isAuthenticated, activeRole } = useAuthStore();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAudience, setFilterAudience] = useState<string>('ALL');

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/content/announcements');
      setAnnouncements(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const filtered = announcements.filter((a) => {
    if (filterAudience === 'ALL') return true;
    return a.targetAudience === filterAudience;
  });

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/10 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-black" />
            <h1 className="text-xl font-bold text-black tracking-tight">Skyline Official Announcements</h1>
            <span className="text-[10px] font-bold uppercase bg-accent/20 text-black border border-black/15 px-2.5 py-0.5 rounded-full">
              Live Broadcasts
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Official collegiate circulars, event agenda updates, and executive memos dispatched to the campus community.
          </p>
        </div>

        <button
          onClick={fetchAnnouncements}
          className="self-start sm:self-auto py-1.5 px-3.5 rounded-full border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-sm"
        >
          <RotateCw className="w-3.5 h-3.5" />
          Refresh Bulletins
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['ALL', 'MEMBERS_ONLY', 'INTERNAL_LEADERSHIP', 'EVENT_PARTICIPANTS'].map((aud) => (
          <button
            key={aud}
            onClick={() => setFilterAudience(aud)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-full border transition-all whitespace-nowrap ${
              filterAudience === aud
                ? 'bg-black text-white border-black'
                : 'bg-white text-black border-black/15 hover:bg-black/5'
            }`}
          >
            {aud.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Announcements List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <RotateCw className="w-7 h-7 text-black animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-black/10 bg-[#fafafa]">
          <Megaphone className="w-8 h-8 text-black/30 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-black">No announcements in this category</h3>
          <p className="text-xs text-[#666666] mt-1">Check back later for official campus circulars.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-white border border-black/10 shadow-card space-y-3 hover:border-black/25 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/5 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-black border border-black/10 shrink-0">
                    <Megaphone className="w-4 h-4 text-black" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-black leading-snug">{item.title}</h3>
                    <p className="text-[11px] text-[#666666]">
                      Issued by: {item.createdBy?.name || 'Skyline Leadership'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-[10px] font-mono uppercase bg-black/5 text-black border border-black/10 px-2 py-0.5 rounded-full font-bold">
                    {item.targetAudience?.replace('_', ' ')}
                  </span>
                  <span className="text-[11px] text-[#777777] font-mono">
                    {new Date(item.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#222222] leading-relaxed whitespace-pre-line">
                {item.content}
              </p>

              {item.event && (
                <div className="pt-2 flex items-center gap-2 text-[11px] text-black">
                  <span className="font-semibold bg-accent/15 border border-black/10 px-2.5 py-0.5 rounded-full">
                    Linked Event: {item.event.title}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

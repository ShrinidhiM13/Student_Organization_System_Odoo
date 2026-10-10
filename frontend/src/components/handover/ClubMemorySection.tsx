import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  BookOpen,
  Search,
  ShieldCheck,
  RotateCw,
  FolderArchive,
  ArrowRight
} from 'lucide-react';

export const ClubMemorySection: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const [handovers, setHandovers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const fetchHandovers = async () => {
    try {
      const res = await api.get('/handover');
      setHandovers(res.data.data);
    } catch (err) {
      console.error('Error fetching handovers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHandovers();
  }, []);

  const handleToggleChecklist = async (handoverId: string, itemIndex: number) => {
    try {
      await api.post(`/handover/${handoverId}/checklist/${itemIndex}/toggle`, {
        isCompleted: true,
      });
      fetchHandovers();
      addToast({
        type: 'success',
        title: 'Checklist Item Verified',
        message: 'Leadership responsibility transition updated.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Failed to update handover item',
      });
    }
  };

  const handleSearchArchives = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      useUIStore.getState().openAuthModal('login');
      addToast({
        type: 'info',
        title: 'Authentication Required',
        message: 'Please sign in to query historical council records.',
      });
      return;
    }
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const res = await api.get(`/handover/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchResults(res.data.data);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Search Failed',
        message: err.response?.data?.message || 'Could not query archives',
      });
    } finally {
      setSearching(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <RotateCw className="w-8 h-8 text-black animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-[1140px] mx-auto px-4 py-8 space-y-10">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#555555] mb-1">
          <BookOpen className="w-4 h-4 text-black" />
          Institutional Memory & Transition
        </div>
        <h2 className="text-2xl font-bold text-black">Club Memory & Leadership Handovers</h2>
        <p className="text-xs text-[#555555] mt-1">
          Continuous knowledge repository preserving council resolutions, past budgets, credential checklists, and executive handovers.
        </p>
      </div>

      {/* Archive Search Engine */}
      <div className="p-6 rounded-xl bg-white border border-black/10 shadow-sm">
        <h3 className="text-sm font-bold text-black mb-2">Historical Knowledge Archive Query</h3>
        <p className="text-xs text-[#555555] mb-4">
          Query past terms, budget balance sheets, vendor contracts, and meeting resolutions across all previous council administrations.
        </p>
        <form onSubmit={handleSearchArchives} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search e.g. 'Gala 2025 Budget', 'ICICI bank mandate', 'Auditorium booking vendor'..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-full border border-black/15 text-xs text-black focus:outline-none focus:border-black"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-5 py-2.5 rounded-full bg-accent hover:bg-accent/90 text-black text-xs font-bold border border-black/15 transition-colors flex items-center gap-2"
          >
            {searching ? <RotateCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 text-black" />}
            Query Memory
          </button>
        </form>

        {/* Results */}
        {searchResults.length > 0 && (
          <div className="mt-4 pt-4 border-t border-black/10 space-y-2">
            <span className="text-[11px] font-bold text-[#555555] uppercase tracking-wider">
              {searchResults.length} Relevant Archive Records Found:
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {searchResults.map((rec, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#fafafa] border border-black/10 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-black">{rec.title}</span>
                    <span className="font-mono text-[10px] text-[#555555]">{rec.termYear || 'Archive'}</span>
                  </div>
                  <p className="text-[#555555] text-[11px] line-clamp-2">{rec.content || rec.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Leadership Handover Checklists Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-black">Active Council Leadership Handovers</h3>
        {!user ? (
          <div className="p-8 rounded-xl bg-[#fafafa] text-black text-center space-y-4 border border-black/15">
            <div className="w-12 h-12 rounded-xl bg-white border border-black/10 flex items-center justify-center mx-auto text-black">
              <FolderArchive className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h4 className="text-base font-bold text-black">Sign In to Access Institutional Archives</h4>
              <p className="text-xs text-[#555555]">
                Council resolutions, executive handover checklists, and audit memories are accessible to verified members, volunteers, and officers.
              </p>
            </div>
            <button
              onClick={() => useUIStore.getState().openAuthModal('login')}
              className="px-6 py-2.5 rounded-full bg-accent hover:bg-accent/90 text-black text-xs font-bold border border-black/15 transition-all shadow-sm inline-flex items-center gap-2"
            >
              Sign In With Student Account
              <ArrowRight className="w-4 h-4 text-black" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {handovers.map((h) => {
              let checklist: any[] = [];
              try {
                checklist = typeof h.checklist === 'string' ? JSON.parse(h.checklist) : h.checklist;
              } catch {
                checklist = [
                  { task: 'Transfer domain & AWS root credentials', isCompleted: true },
                  { task: 'ICICI Bank signatory resolution to new Treasurer', isCompleted: false },
                  { task: 'Physical inventory count (mics, banners, audio gear)', isCompleted: false },
                ];
              }

              const completedCount = checklist.filter((i: any) => i.isCompleted).length;
              const progress = Math.round((completedCount / (checklist.length || 1)) * 100);

              return (
                <div
                  key={h.id}
                  className="p-6 rounded-xl bg-white border border-black/10 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-black bg-yellow-light/20 px-2.5 py-0.5 rounded-full border border-black/10">
                        Term: {h.termYear}
                      </span>
                      <span className="text-xs font-bold text-[#555555]">
                        Role: {(h.role || 'COUNCIL').replace('_', ' ')}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-black">{h.title}</h4>
                    <p className="text-xs text-[#555555] mt-1">{h.notes || 'Official council transition handover.'}</p>

                    {/* Checklist Progress */}
                    <div className="mt-4 pt-3 border-t border-black/10">
                      <div className="flex justify-between text-xs text-[#555555] mb-1.5">
                        <span>Transition Progress</span>
                        <span className="font-mono font-bold text-black">{progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-black/5 rounded-full overflow-hidden mb-4">
                        <div
                          className="h-full bg-accent rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      {/* Items */}
                      <div className="space-y-2">
                        {checklist.map((item: any, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 text-xs text-black p-2.5 rounded-xl bg-[#fafafa] border border-black/10"
                          >
                            <input
                              type="checkbox"
                              checked={item.isCompleted}
                              onChange={() => handleToggleChecklist(h.id, idx)}
                              className="mt-0.5 text-black focus:ring-black rounded"
                            />
                            <span className={item.isCompleted ? 'line-through text-[#555555]' : 'font-medium'}>
                              {item.task || item}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-black/10 text-[11px] text-[#555555] flex items-center justify-between">
                    <span>Authorized by Presidential Council</span>
                    <span className="flex items-center gap-1 text-green-mid font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified Audit Log
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

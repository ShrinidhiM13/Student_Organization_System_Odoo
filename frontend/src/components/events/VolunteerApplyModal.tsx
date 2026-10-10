import React, { useState } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import { X, HeartHandshake, CheckCircle2, RotateCw, Sparkles, Award } from 'lucide-react';

export const VolunteerApplyModal: React.FC = () => {
  const { selectedEventForVolunteering, setSelectedEventForVolunteering, addToast } = useUIStore();
  const { user } = useAuthStore();

  const [department, setDepartment] = useState('Logistics & Stage Operations');
  const [skills, setSkills] = useState('');
  const [availability, setAvailability] = useState('Full Day (Setup + Event + Teardown)');
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(false);

  if (!selectedEventForVolunteering) return null;
  const event = selectedEventForVolunteering;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/events/${event.id}/volunteer-apply`, {
        department,
        skills,
        availability,
      });

      setApplied(true);
      addToast({
        type: 'success',
        title: 'Volunteer Application Submitted',
        message: `Your application to crew for ${event.title} is under review.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.response?.data?.message || 'Could not submit volunteer application',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedEventForVolunteering(null);
    setApplied(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="relative w-full max-w-md bg-white rounded-xl border border-black overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-black bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#ffc60a] text-black border border-black flex items-center justify-center font-bold">
              <HeartHandshake className="w-4 h-4 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black">Volunteer for Event</h3>
              <p className="text-xs text-[#555555] line-clamp-1">{event.title}</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full text-black hover:bg-black hover:text-white border border-black transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {applied ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 rounded-full bg-[#74ad00]/20 border border-black text-black mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-[#74ad00]" />
              </div>
              <h4 className="text-base font-bold text-black">Application Submitted!</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                The Event Head will review your application. Upon approval, you will receive your crew pass,
                briefing schedule, and task checklist.
              </p>
              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black font-bold text-xs border border-black transition-all"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-black text-xs text-black flex items-center gap-2">
                <Award className="w-4 h-4 text-black shrink-0" />
                <span>Volunteers receive official council certificates, free meals, and event swag.</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">Preferred Track</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none bg-white"
                >
                  <option>Logistics & Stage Operations</option>
                  <option>Registration & QR Check-in Desk</option>
                  <option>Technical Audio/Visual Support</option>
                  <option>Speaker & VIP Escort</option>
                  <option>Merchandise & Swag Distribution</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  Relevant Experience or Skills
                </label>
                <textarea
                  required
                  rows={3}
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. Organized collegiate hackathon 2025, audio console management, crowd control..."
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">Availability Window</label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none bg-white"
                >
                  <option>Full Day (Setup + Event + Teardown)</option>
                  <option>Morning Session Only (08:00 - 13:00)</option>
                  <option>Afternoon / Evening Session (13:00 - 19:00)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-full bg-[#ffc60a] hover:bg-black hover:text-white text-black font-bold text-xs border border-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Submit Volunteer Application
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

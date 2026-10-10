import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { QRCodeSVG } from 'qrcode.react';
import {
  HeartHandshake,
  CheckCircle2,
  Clock,
  Award,
  ListTodo,
  Calendar,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export const VolunteerDashboard: React.FC = () => {
  const { user } = useAuthStore();

  const [duties, setDuties] = useState([
    {
      id: '1',
      task: 'Setup Audio / Visual microphones & VIP podium',
      event: 'Skyline Annual Tech Gala 2026',
      time: '08:00 AM - 10:30 AM',
      isCompleted: true,
    },
    {
      id: '2',
      task: 'Manage delegate registration & QR scanner check-in desk #2',
      event: 'Skyline Annual Tech Gala 2026',
      time: '10:30 AM - 01:00 PM',
      isCompleted: false,
    },
    {
      id: '3',
      task: 'Coordinate stage escort for Keynote Speakers',
      event: 'Skyline Annual Tech Gala 2026',
      time: '02:00 PM - 04:30 PM',
      isCompleted: false,
    },
  ]);

  const toggleDuty = (id: string) => {
    setDuties((prev) =>
      prev.map((d) => (d.id === id ? { ...d, isCompleted: !d.isCompleted } : d))
    );
  };

  const completedCount = duties.filter((d) => d.isCompleted).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-campus-border gap-4">
        <div>
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-amber-600" />
            <h1 className="text-xl font-bold text-campus-slate">Volunteer Crew Headquarters</h1>
            <span className="text-[10px] font-bold uppercase bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
              Event Operations Crew
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track assigned event shifts, verify entrance check-in, and log collegiate service hours.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-mono font-bold text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
          <Clock className="w-4 h-4 text-campus-blue" />
          <span>Logged Volunteer Hours: 14.5 hrs</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Digital Crew Pass */}
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 text-white p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-bold text-xs uppercase tracking-wider text-amber-400">
                Official Crew Pass
              </span>
              <span className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded">
                STAGE & LOGISTICS
              </span>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-amber-400 flex items-center justify-center text-lg font-bold">
                {user?.name?.charAt(0).toUpperCase() || 'V'}
              </div>
              <div>
                <h3 className="font-bold text-base leading-tight">{user?.name}</h3>
                <p className="text-xs text-slate-300">{user?.email}</p>
                <p className="text-[11px] font-mono text-amber-300 mt-1">
                  Role: Accredited Event Volunteer
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 space-y-1">
              <div>Includes crew breakfast, lunch, and official Skyline kit.</div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex items-center justify-between">
            <div className="p-2 bg-white rounded-lg">
              <QRCodeSVG value={`VOLUNTEER_PASS:${user?.id}:STAGE_LOGISTICS`} size={64} level="M" />
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase">Entrance</span>
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1 justify-end">
                <ShieldCheck className="w-3.5 h-3.5" />
                Crew Pass Valid
              </span>
            </div>
          </div>
        </div>

        {/* Right 2 Cols: Assigned Duties Checklist */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-campus-border shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-amber-600" />
              Assigned Operational Duties ({completedCount} / {duties.length} Completed)
            </h3>
            <span className="text-xs text-slate-400">Checked items are verified in real-time</span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all"
              style={{ width: `${(completedCount / duties.length) * 100}%` }}
            />
          </div>

          <div className="space-y-3 pt-2">
            {duties.map((duty) => (
              <div
                key={duty.id}
                onClick={() => toggleDuty(duty.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                  duty.isCompleted
                    ? 'border-emerald-200 bg-emerald-50/40 text-slate-500'
                    : 'border-slate-200 bg-white hover:border-slate-300 text-slate-900'
                }`}
              >
                <input
                  type="checkbox"
                  checked={duty.isCompleted}
                  onChange={() => toggleDuty(duty.id)}
                  className="mt-1 text-amber-600 focus:ring-amber-500 rounded"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${duty.isCompleted ? 'line-through text-slate-400' : ''}`}>
                      {duty.task}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{duty.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{duty.event}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600 shrink-0" />
              <span>Official Certificate of Appreciation will be issued upon 100% duty completion.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

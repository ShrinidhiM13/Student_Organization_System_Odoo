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
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black gap-4">
        <div>
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-black" />
            <h1 className="text-xl font-bold text-black">Volunteer Crew Headquarters</h1>
            <span className="text-[10px] font-bold uppercase bg-[#ffc60a]/20 text-black border border-black px-2.5 py-0.5 rounded-full">
              Event Operations Crew
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Track assigned event shifts, verify entrance check-in, and log collegiate service hours.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-mono font-bold text-black bg-white border border-black px-3.5 py-1.5 rounded-full">
          <Clock className="w-4 h-4 text-black" />
          <span>Logged Volunteer Hours: 14.5 hrs</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Digital Crew Pass */}
        <div className="rounded-xl bg-white border border-black text-black p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <span className="font-bold text-xs uppercase tracking-wider text-black">
                Official Crew Pass
              </span>
              <span className="text-[10px] font-mono bg-slate-100 border border-black px-2 py-0.5 rounded-full font-bold">
                STAGE & LOGISTICS
              </span>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="w-14 h-14 rounded-full bg-[#ffc60a] border border-black flex items-center justify-center text-lg font-bold text-black">
                {user?.name?.charAt(0).toUpperCase() || 'V'}
              </div>
              <div>
                <h3 className="font-bold text-base leading-tight text-black">{user?.name}</h3>
                <p className="text-xs text-[#555555]">{user?.email}</p>
                <p className="text-[11px] font-mono text-black font-semibold mt-1">
                  Role: Accredited Event Volunteer
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-black text-xs text-black space-y-1">
              <div>Includes crew breakfast, lunch, and official Skyline kit.</div>
            </div>
          </div>

          <div className="pt-6 border-t border-black flex items-center justify-between">
            <div className="p-2 bg-white rounded-lg border border-black">
              <QRCodeSVG value={`VOLUNTEER_PASS:${user?.id}:STAGE_LOGISTICS`} size={64} level="M" />
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#555555] block uppercase font-medium">Entrance</span>
              <span className="text-xs font-bold text-[#74ad00] flex items-center gap-1 justify-end">
                <ShieldCheck className="w-3.5 h-3.5" />
                Crew Pass Valid
              </span>
            </div>
          </div>
        </div>

        {/* Right 2 Cols: Assigned Duties Checklist */}
        <div className="lg:col-span-2 rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-black" />
              Assigned Operational Duties ({completedCount} / {duties.length} Completed)
            </h3>
            <span className="text-xs text-[#555555]">Checked items are verified in real-time</span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-black">
            <div
              className="h-full bg-[#ffc60a] rounded-full transition-all"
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
                    ? 'border-black bg-slate-50 text-[#555555]'
                    : 'border-black bg-white hover:bg-slate-50 text-black'
                }`}
              >
                <input
                  type="checkbox"
                  checked={duty.isCompleted}
                  onChange={() => toggleDuty(duty.id)}
                  className="mt-1 accent-black rounded"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${duty.isCompleted ? 'line-through text-[#555555]' : 'text-black'}`}>
                      {duty.task}
                    </span>
                    <span className="text-[10px] font-mono text-[#555555]">{duty.time}</span>
                  </div>
                  <p className="text-[11px] text-[#555555] mt-0.5">{duty.event}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-black p-4 rounded-xl bg-slate-50 border border-black text-xs text-black flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-black shrink-0" />
              <span>Official Certificate of Appreciation will be issued upon 100% duty completion.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

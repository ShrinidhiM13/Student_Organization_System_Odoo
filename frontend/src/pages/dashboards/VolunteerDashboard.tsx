import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { api } from '../../lib/api';
import { QRCodeSVG } from 'qrcode.react';
import {
  HeartHandshake,
  CheckCircle2,
  Clock,
  Award,
  ListTodo,
  Calendar,
  Sparkles,
  ShieldCheck,
  QrCode,
  RotateCw,
  Receipt
} from 'lucide-react';

export const VolunteerDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast, setReceiptUploadOpen } = useUIStore();

  const [scanCode, setScanCode] = useState('');
  const [scanning, setScanning] = useState(false);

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

  const handleValidateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanCode.trim()) return;

    setScanning(true);
    try {
      await api.post('/ticketing/check-in', {
        bookingReference: scanCode.trim(),
      });
      addToast({
        type: 'success',
        title: 'Check-in Confirmed!',
        message: `Pass #${scanCode} validated successfully. Entrance permitted.`,
      });
      setScanCode('');
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Validation Failed',
        message: err.response?.data?.message || 'Invalid or already checked-in ticket code.',
      });
    } finally {
      setScanning(false);
    }
  };

  const completedCount = duties.filter((d) => d.isCompleted).length;

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/10 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-black" />
            <h1 className="text-xl font-bold text-black tracking-tight">Volunteer Crew Headquarters</h1>
            <span className="text-[10px] font-bold uppercase bg-[#ffc60a]/20 text-black border border-black/15 px-2.5 py-0.5 rounded-full">
              Operations Crew
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Track assigned event shifts, verify entrance check-in at event doors, and log service hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-black bg-white border border-black/15 px-3.5 py-1.5 rounded-full shadow-sm">
            <Clock className="w-4 h-4 text-black" />
            <span>Logged Service: 14.5 hrs</span>
          </div>
          <button
            onClick={() => setReceiptUploadOpen(true)}
            className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-black/80 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Receipt className="w-3.5 h-3.5" />
            Submit Expense
          </button>
        </div>
      </div>

      {/* Gate QR Ticket Check-in Scanner Box */}
      <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-black border border-black/10">
              <QrCode className="w-4 h-4 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black">Gate Ticket Validator &amp; QR Scanner</h3>
              <p className="text-[11px] text-[#555555]">
                Scan attendee QR code or type ticket booking code (e.g. TKT-...) for instantaneous check-in.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleValidateTicket} className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="text"
            value={scanCode}
            onChange={(e) => setScanCode(e.target.value)}
            placeholder="Type ticket reference or scan QR data..."
            className="flex-1 px-4 py-2 rounded-xl border border-black/15 text-xs font-mono text-black focus:outline-none focus:border-black"
          />
          <button
            type="submit"
            disabled={scanning || !scanCode.trim()}
            className="py-2 px-5 rounded-xl bg-black text-white text-xs font-bold hover:bg-black/80 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {scanning ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
            Validate &amp; Admit
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Digital Crew Pass */}
        <div className="rounded-2xl bg-white border border-black/10 shadow-card text-black p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <span className="font-bold text-xs uppercase tracking-wider text-black">
                Official Crew Pass
              </span>
              <span className="text-[10px] font-mono bg-[#fafafa] border border-black/10 px-2 py-0.5 rounded-full font-bold">
                STAGE &amp; LOGISTICS
              </span>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="w-14 h-14 rounded-full bg-[#ffc60a] border border-black/15 flex items-center justify-center text-lg font-bold text-black shadow-sm">
                {user?.name?.charAt(0).toUpperCase() || 'V'}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-base leading-tight text-black truncate">{user?.name}</h3>
                <p className="text-xs text-[#555555] truncate">{user?.email}</p>
                <p className="text-[11px] font-mono text-black font-semibold mt-1">
                  Role: Accredited Event Volunteer
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#fafafa] border border-black/10 text-xs text-black space-y-1">
              <div>Includes crew credentials, food coupon, and official Skyline kit.</div>
            </div>
          </div>

          <div className="pt-6 border-t border-black/10 flex items-center justify-between">
            <div className="p-2 bg-white rounded-xl border border-black/15 shadow-sm">
              <QRCodeSVG value={`VOLUNTEER_PASS:${user?.id}:STAGE_LOGISTICS`} size={64} level="M" />
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#555555] block uppercase font-medium">Entrance</span>
              <span className="text-xs font-bold text-green-mid flex items-center gap-1 justify-end">
                <ShieldCheck className="w-3.5 h-3.5" />
                Crew Pass Valid
              </span>
            </div>
          </div>
        </div>

        {/* Right 2 Cols: Assigned Duties Checklist */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-black/10 shadow-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-black" />
              Assigned Operational Duties ({completedCount} / {duties.length} Completed)
            </h3>
            <span className="text-xs text-[#555555]">Checked items are verified in real-time</span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-black/5 rounded-full overflow-hidden border border-black/10">
            <div
              className="h-full bg-accent rounded-full transition-all"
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
                    ? 'border-black/10 bg-[#fafafa] text-[#777777]'
                    : 'border-black/15 bg-white hover:border-black/30 text-black shadow-xs'
                }`}
              >
                <input
                  type="checkbox"
                  checked={duty.isCompleted}
                  onChange={() => toggleDuty(duty.id)}
                  className="mt-1 accent-black rounded cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold truncate ${duty.isCompleted ? 'line-through text-[#777777]' : 'text-black'}`}>
                      {duty.task}
                    </span>
                    <span className="text-[10px] font-mono text-[#555555] shrink-0">{duty.time}</span>
                  </div>
                  <p className="text-[11px] text-[#555555] mt-0.5">{duty.event}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-black/10 p-4 rounded-xl bg-[#fafafa] border border-black/10 text-xs text-black flex items-center justify-between">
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

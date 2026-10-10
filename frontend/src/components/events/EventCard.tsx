import React from 'react';
import { Calendar, MapPin, Users, Ticket, HeartHandshake, ShieldAlert, Sparkles, Lock } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category?: string;
  venue?: string;
  location?: string;
  startDate: string;
  endDate: string;
  totalCapacity: number;
  availableSeats: number;
  waitlistCapacity?: number;
  waitlistCount?: number;
  isMembersOnly?: boolean;
  accessType?: string;
  status: string;
  coverImageUrl?: string;
  imageUrl?: string;
  ticketPrice: number | string;
  memberTicketPrice?: number | string;
}

interface EventCardProps {
  event: EventItem;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const { setSelectedEventForTickets, setSelectedEventForVolunteering, openAuthModal } = useUIStore();
  const { isAuthenticated } = useAuthStore();

  const bookedSeats = event.totalCapacity - event.availableSeats;
  const occupancyPercentage = Math.min(100, Math.round((bookedSeats / event.totalCapacity) * 100));
  const isSoldOut = event.availableSeats <= 0;
  const isNearlyFull = event.availableSeats > 0 && occupancyPercentage >= 85;

  const formattedDate = new Date(event.startDate).toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedTime = new Date(event.startDate).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const displayVenue = event.venue || event.location || 'Campus Auditorium';
  const displayImage = event.coverImageUrl || event.imageUrl;
  const isMembersOnly = event.isMembersOnly || event.accessType === 'MEMBERS_ONLY';
  const displayCategory = event.category || (isMembersOnly ? 'MEMBERS ONLY' : 'CONFERENCE');
  const ticketPrice = Number(event.ticketPrice) || 0;
  const memberPrice = Number(event.memberTicketPrice) || Math.round(ticketPrice * 0.8);

  const handleBookClick = () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setSelectedEventForTickets(event);
  };

  const handleVolunteerClick = () => {
    if (!isAuthenticated) {
      openAuthModal('signup', 'VOLUNTEER');
      return;
    }
    setSelectedEventForVolunteering(event);
  };

  return (
    <div className="group rounded-2xl bg-white border border-campus-border shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Event Image / Header */}
      <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
        {displayImage ? (
          <img
            src={displayImage}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-slate-900 via-blue-950 to-slate-800 flex items-center justify-center">
            <Sparkles className="w-12 h-12 text-blue-400/40" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/90 backdrop-blur-md text-campus-slate shadow-sm">
            {displayCategory}
          </span>

          {isMembersOnly && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500 text-white flex items-center gap-1 shadow-sm">
              <Lock className="w-3 h-3" />
              Members Only
            </span>
          )}
        </div>

        {/* Urgency Ribbon on Cover */}
        {isSoldOut ? (
          <div className="absolute bottom-3 left-3 bg-rose-600 text-white px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md">
            <ShieldAlert className="w-3.5 h-3.5" />
            Sold Out • Seat Rescue Waitlist Open
          </div>
        ) : isNearlyFull ? (
          <div className="absolute bottom-3 left-3 bg-amber-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md animate-pulse">
            ⚡ Only {event.availableSeats} seats left!
          </div>
        ) : null}
      </div>

      {/* Body Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-campus-slate group-hover:text-campus-blue transition-colors line-clamp-1">
            {event.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
            {event.description}
          </p>

          {/* Logistics Metadata */}
          <div className="mt-4 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-medium">{formattedDate} • {formattedTime}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{displayVenue}</span>
            </div>
          </div>

          {/* Capacity Progress Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-1.5">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {event.availableSeats} seats available
              </span>
              <span className="font-mono">{occupancyPercentage}% booked</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isSoldOut
                    ? 'bg-rose-500'
                    : isNearlyFull
                    ? 'bg-amber-500'
                    : 'bg-gradient-to-r from-campus-blue to-campus-cyan'
                }`}
                style={{ width: `${occupancyPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Pricing & Footer Actions */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-xs text-slate-400">From</span>
              <span className="text-lg font-bold font-mono text-campus-slate ml-1">
                ₹{memberPrice.toLocaleString('en-IN')}
              </span>
              {ticketPrice > memberPrice && (
                <span className="text-xs text-slate-400 line-through ml-2">
                  ₹{ticketPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              20% Member Off
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleBookClick}
              className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                isSoldOut
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-campus-blue hover:bg-campus-blue-hover text-white shadow-campus-blue/20'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              {isSoldOut ? 'Join Waitlist' : 'Get Tickets'}
            </button>

            <button
              onClick={handleVolunteerClick}
              className="py-2 px-3 rounded-xl font-semibold text-xs border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <HeartHandshake className="w-3.5 h-3.5 text-slate-400" />
              Volunteer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Calendar, MapPin, Ticket, HeartHandshake, ShieldAlert, Sparkles, Lock } from 'lucide-react';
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
  sponsors?: Array<{ id: string; name: string; logoUrl?: string; contributionAmount?: number }>;
}

interface EventCardProps {
  event: EventItem;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const { setSelectedEventForTickets, setSelectedEventForVolunteering, openAuthModal } = useUIStore();
  const { isAuthenticated, user, activeRole } = useAuthStore();
  const isMember = isAuthenticated && !!(
    user?.role === 'MEMBER' ||
    activeRole === 'MEMBER' ||
    user?.isStudentVerified ||
    user?.membershipStatus === 'ACTIVE' ||
    user?.studentApplication?.status === 'APPROVED'
  );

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
    <div className="group rounded-2xl bg-white border border-black/10 hover:border-black/25 shadow-card hover:shadow-card-hover transition-all duration-300 ease-out overflow-hidden flex flex-col">
      {/* Event Image / Header */}
      <div className="relative h-52 w-full bg-[#f8fafc] overflow-hidden border-b border-black/10">
        {displayImage ? (
          <img
            src={displayImage}
            alt={event.title}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-[#f8fafc] flex items-center justify-center">
            <Calendar className="w-10 h-10 text-slate-300" />
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-xs text-black border border-black/15 shadow-sm">
            {displayCategory}
          </span>

          {isMembersOnly && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-yellow-light text-black border border-black/15 shadow-sm flex items-center gap-1">
              <Lock className="w-3 h-3 text-black" />
              Members Only
            </span>
          )}
        </div>

        {/* Live Seat Status Banner */}
        <div className="absolute bottom-3 left-3 right-3">
          {isSoldOut ? (
            <div className="px-3 py-1.5 rounded-xl bg-black/90 backdrop-blur-xs text-white text-xs font-bold flex items-center justify-between border border-black/20 shadow-sm">
              <span className="flex items-center gap-1.5 text-yellow-light">
                <ShieldAlert className="w-3.5 h-3.5" />
                Sold Out
              </span>
              <span className="text-[10px] uppercase tracking-wide text-white/80 font-mono">
                Waitlist Open
              </span>
            </div>
          ) : isNearlyFull ? (
            <div className="px-3 py-1.5 rounded-xl bg-yellow-light text-black text-xs font-bold flex items-center justify-between border border-black/15 shadow-sm">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-mid animate-pulse" />
                Filling Fast
              </span>
              <span className="text-[10px] font-mono font-bold">
                {event.availableSeats} spots left
              </span>
            </div>
          ) : (
            <div className="px-3 py-1 rounded-xl bg-white/95 backdrop-blur-xs text-black text-[11px] font-medium flex items-center justify-between border border-black/10 shadow-sm">
              <span>Capacity: {event.totalCapacity}</span>
              <span className="font-mono font-bold text-green-mid">{event.availableSeats} available</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-base font-bold text-black transition-colors line-clamp-1">
            {event.title}
          </h3>

          <p className="text-xs text-[#555555] mt-1.5 line-clamp-2 leading-relaxed">
            {event.description}
          </p>

          {/* Date & Location */}
          <div className="mt-3.5 space-y-1.5 text-xs text-[#555555]">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-black shrink-0" />
              <span>
                {formattedDate} • {formattedTime}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-black shrink-0" />
              <span className="truncate">{displayVenue}</span>
            </div>
          </div>

          {/* Sponsors Highlight */}
          {event.sponsors && event.sponsors.length > 0 && (
            <div className="pt-2 border-t border-black/5 flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-black">Sponsored by:</span>
              {event.sponsors.map((s, idx) => (
                <span
                  key={s.id || idx}
                  className="text-[10px] font-semibold bg-[#6ca2fc]/20 text-black border border-black/20 px-2 py-0.5 rounded-full"
                >
                  {s.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Occupancy Progress */}
        <div className="space-y-1.5 pt-3 border-t border-black/10">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#555555]">Occupancy</span>
            <span className="font-mono font-bold text-black">{occupancyPercentage}%</span>
          </div>
          <div className="w-full h-1.5 bg-black/5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                isSoldOut
                  ? 'bg-red-mid'
                  : isNearlyFull
                  ? 'bg-yellow-light'
                  : 'bg-accent'
              }`}
              style={{ width: `${occupancyPercentage}%` }}
            />
          </div>
        </div>

        {/* Price & Action Footer */}
        <div className="pt-2 flex items-center justify-between gap-2">
          {/* Price Tag */}
          <div>
            <div className="text-[10px] text-[#555555] font-medium uppercase tracking-wider">
              {isMember ? 'Member Pass Fee' : 'Pass Fee'}
            </div>
            <div className="flex items-baseline gap-1.5">
              {isMember ? (
                <>
                  <span className="text-lg font-bold font-mono text-black">
                    {memberPrice === 0 ? 'Free' : `₹${memberPrice}`}
                  </span>
                  <span className="text-[10px] text-green-mid font-semibold font-mono">
                    Member Pass
                  </span>
                </>
              ) : (
                <span className="text-lg font-bold font-mono text-black">
                  {ticketPrice === 0 ? 'Free' : `₹${ticketPrice}`}
                </span>
              )}
            </div>
          </div>

          {/* Buttons: 2 clear buttons (Participate / Volunteer) */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleVolunteerClick}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-2xs"
              title="Apply to volunteer for this event"
            >
              <HeartHandshake className="w-3.5 h-3.5 text-slate-600" />
              <span>Volunteer</span>
            </button>

            <button
              onClick={handleBookClick}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border shadow-xs ${
                isSoldOut
                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300'
                  : 'bg-slate-900 hover:bg-black text-white border-slate-900'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>{isSoldOut ? 'Waitlist' : 'Participate'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

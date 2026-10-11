import React from 'react';
import { Mail, MapPin, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-black/10 bg-white pt-12 pb-8 mt-20">
      <div className="max-w-[1140px] mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-black/10">
          {/* Column 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/Skyline Student Organization System Logo.png"
                alt="Skyline Logo"
                className="w-9 h-9 rounded-xl object-contain border border-black/15 shadow-xs bg-white"
              />
              <div>
                <span className="font-bold text-base text-black tracking-tight leading-none block">SKYLINE</span>
                <span className="text-[11px] text-slate-500 font-medium">Student Organization System</span>
              </div>
            </div>
            <p className="text-xs text-[#555555] leading-relaxed max-w-sm">
              Connecting university students with campus events, flagship conferences, student store merchandise,
              and volunteer leadership opportunities.
            </p>
          </div>

          {/* Column 2: Student Opportunities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3">Student Hub</h4>
            <ul className="space-y-2 text-xs text-[#555555]">
              <li>Student Member Verification</li>
              <li>Events & Digital Ticket Passes</li>
              <li>Merchandise & Official Campus Store</li>
              <li>Fundraising Exhibitions</li>
              <li>Volunteer Opportunities</li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3">Campus Office</h4>
            <div className="space-y-2 text-xs text-[#555555]">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-black shrink-0 mt-0.5" />
                <span>Student Hub Desk, Central Quadrangle, Skyline Campus</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-black shrink-0" />
                <span>support@skylineorg.edu</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-black shrink-0" />
                <span>https://skylineorg.edu</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#555555] gap-4">
          <p>© 2026 Skyline Student Organization System. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Student Code of Conduct</span>
            <span>Terms of Use</span>
            <span>Privacy Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

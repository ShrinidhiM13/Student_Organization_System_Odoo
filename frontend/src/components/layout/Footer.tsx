import React from 'react';
import { ShieldCheck, Mail, MapPin, Globe, Award } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-campus-border bg-white pt-12 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-100">
          {/* Column 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-campus-blue flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-campus-slate">SKYLINE</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Official Student Activities Council & Collegiate Network platform. Empowering leadership,
              student conferences, verified credentials, and campus commerce.
            </p>
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              System Status: All Services Operational
            </div>
          </div>

          {/* Column 2: Governance & Portals */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">Governance</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>Presidential Executive Council</li>
              <li>Treasury & Financial Audit Ledger</li>
              <li>Event Head Technical Steering</li>
              <li>Seat Rescue Policy & Protocols</li>
              <li>Receipt-to-Books Anti-Fraud Policy</li>
            </ul>
          </div>

          {/* Column 3: Student Opportunities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">Opportunities</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>Student Member Verification</li>
              <li>Event Volunteer Cohorts</li>
              <li>Merchandise & Official Swag</li>
              <li>Fundraising Initiatives</li>
              <li>Club Memory Leadership Handover</li>
            </ul>
          </div>

          {/* Column 4: Secretariat & Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">Secretariat</h4>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>Student Activities Center, Skyline Main Campus, BLR</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>support@skylineorg.edu</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                <span>https://skylineorg.edu</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-4">
          <p>© 2026 Skyline Student Organization System. Built with Kinetic Campus Design System.</p>
          <div className="flex items-center gap-6">
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Student Code of Conduct</span>
            <span>Reimbursement Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

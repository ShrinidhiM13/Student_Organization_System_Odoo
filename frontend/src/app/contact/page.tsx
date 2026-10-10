"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Mail, MapPin, Send, CheckCircle2, MessageSquare } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 max-w-4xl mx-auto px-4 sm:px-6 w-full">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs font-black uppercase tracking-wider text-[#0879E8]">
            Get In Touch
          </span>
          <h1 className="text-4xl font-black text-[#102B4C]">
            Contact Skyline Executive Board
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Questions regarding membership dues, upcoming event sponsorships, or volunteer coordination? We'd love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
          {/* Info Side */}
          <div className="space-y-6 md:border-r md:border-slate-100 md:pr-6">
            <h3 className="text-base font-extrabold text-[#102B4C]">Campus Office</h3>
            <div className="space-y-4 text-xs text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0879E8] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Student Union Building</p>
                  <p>Room 304 B, North Quad Campus</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0879E8] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Executive Email</p>
                  <p>executive@skyline.org</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EAF4FF] border border-blue-100 text-xs text-slate-700">
              <p className="font-bold text-[#102B4C] mb-1">Office Hours</p>
              <p className="text-[11px] leading-relaxed">
                Monday - Thursday: 2:00 PM – 5:00 PM<br />
                Friday: Closed for Event Setup
              </p>
            </div>
          </div>

          {/* Form Side */}
          <div className="md:col-span-2">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Enquiry Received</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Thank you, {name}. A member of the Skyline leadership committee will review your message promptly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Jordan Lee"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jordan@campus.edu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subject / Topic
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Spring Gala Sponsorship or Volunteer Question"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide details on how we can help..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#102B4C] hover:bg-[#08182b] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4 text-[#D8F36A]" />
                  <span>Send Message to Committee</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

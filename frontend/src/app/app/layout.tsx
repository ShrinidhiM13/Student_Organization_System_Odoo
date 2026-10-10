"use client";

import React from "react";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";
import { FloatingTicketWidget } from "@/components/layout/FloatingTicketWidget";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#EAF4FF] text-slate-800 font-sans min-h-screen antialiased p-2 sm:p-3 md:p-4 lg:p-5 flex items-stretch justify-center">
      {/* Main App Shell from Stitch */}
      <div
        className="w-full max-w-[1780px] min-h-[920px] flex flex-row gap-4 relative"
        data-purpose="app-container"
      >
        {/* Left Sidebar */}
        <AppSidebar />

        {/* Main Content Surface */}
        <main
          className="flex-1 bg-white rounded-3xl border border-[#D5E6FA] shadow-sm flex flex-col overflow-hidden min-w-0"
          data-purpose="main-content-surface"
        >
          {/* Top Header */}
          <AppHeader />

          {/* Scrollable Viewport */}
          <div
            className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-7 space-y-8"
            data-purpose="scrollable-content"
          >
            {children}
          </div>
        </main>

        {/* Floating Quick Tickets Widget */}
        <FloatingTicketWidget />
      </div>
    </div>
  );
}

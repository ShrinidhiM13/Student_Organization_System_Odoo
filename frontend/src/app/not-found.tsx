import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#EAF4FF] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-slate-200 shadow-xl text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#0879E8] font-black text-2xl flex items-center justify-center mx-auto shadow-sm">
          404
        </div>
        <h1 className="text-2xl font-black text-slate-900">Page Not Found</h1>
        <p className="text-xs text-slate-500 leading-relaxed">
          The requested campus resource or club page does not exist or has been relocated.
        </p>
        <Link
          href="/"
          className="inline-block w-full py-2.5 rounded-xl bg-[#0879E8] hover:bg-blue-600 text-white font-bold text-xs shadow-md transition-colors"
        >
          Return to Skyline Home
        </Link>
      </div>
    </div>
  );
}

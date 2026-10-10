"use client";

import React, { useState } from "react";
import { FundraiserCampaign, VolunteerTask } from "@/types";
import { MOCK_FUNDRAISERS } from "@/lib/mocks/fundraisers.mock";
import { formatCurrency } from "@/lib/utils/formatters";
import {
  Target,
  Plus,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  Calendar,
  Sparkles,
} from "lucide-react";

export default function FundraisingTasksPage() {
  const [campaigns, setCampaigns] = useState<FundraiserCampaign[]>(MOCK_FUNDRAISERS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toggleTaskStatus = (campId: string, taskId: string) => {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id === campId) {
          const updatedTasks = c.tasks.map((t) => {
            if (t.id === taskId) {
              const nextStatus: VolunteerTask["status"] = t.status === "DONE" ? "TODO" : "DONE";
              return { ...t, status: nextStatus };
            }
            return t;
          });
          return { ...c, tasks: updatedTasks };
        }
        return c;
      })
    );
    setToastMessage("Volunteer task status updated!");
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900">
              Core Module
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Volunteer Coordination
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Fundraising & Volunteer Task Board
          </h1>
          <p className="text-xs text-slate-600">
            Coordinate bake sales and donation drives. Assign responsibilities, track supplies, and monitor fundraising milestones.
          </p>
        </div>
      </div>

      {/* Campaigns Grid */}
      <div className="space-y-6">
        {campaigns.map((camp) => {
          const progressPct = Math.round((camp.raisedAmount / camp.targetAmount) * 100);
          const completedTasks = camp.tasks.filter((t) => t.status === "DONE").length;

          return (
            <div
              key={camp.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#102B4C] text-[#D8F36A]">
                      Campaign Goal: {formatCurrency(camp.targetAmount)}
                    </span>
                    <span className="text-xs font-bold text-emerald-600">
                      {progressPct}% Raised
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-[#102B4C] mt-1">
                    {camp.title}
                  </h2>
                  <p className="text-xs text-slate-600 max-w-2xl mt-1">
                    {camp.description}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-slate-400 block uppercase">
                    Funds Collected
                  </span>
                  <span className="text-2xl font-black text-slate-900">
                    {formatCurrency(camp.raisedAmount)}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, progressPct)}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>$0</span>
                  <span>Target: {formatCurrency(camp.targetAmount)}</span>
                </div>
              </div>

              {/* Volunteer Tasks Board */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#0879E8]" />
                    <span>Volunteer Responsibility Assignments</span>
                  </h4>
                  <span className="text-xs font-bold text-[#0879E8]">
                    {completedTasks} of {camp.tasks.length} Completed
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {camp.tasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => toggleTaskStatus(camp.id, task.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                        task.status === "DONE"
                          ? "bg-slate-50/70 border-slate-200"
                          : "bg-[#F4F9FF] border-blue-200 hover:border-[#0879E8]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={task.status === "DONE"}
                          onChange={() => {}}
                          className="mt-1 w-4 h-4 rounded text-[#0879E8] focus:ring-blue-400 border-slate-300 cursor-pointer"
                        />
                        <div>
                          <p
                            className={`text-xs font-bold ${
                              task.status === "DONE" ? "text-slate-400 line-through" : "text-slate-900"
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Assigned to: <strong>{task.assignedToName || "Unassigned"}</strong> • Due: {task.dueDate}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                          task.status === "DONE"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

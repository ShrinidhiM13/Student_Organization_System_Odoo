"use client";

import React, { useState } from "react";
import { FundraiserCampaign, VolunteerTask } from "@/types";
import { MOCK_FUNDRAISERS } from "@/lib/mocks/fundraisers.mock";
import { formatCurrency } from "@/lib/utils/formatters";
import { useAuth } from "@/lib/context/AuthContext";
import {
  Target,
  Plus,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  Calendar,
  Sparkles,
  Edit,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";

export default function FundraisingTasksPage() {
  const { currentRole } = useAuth();

  // Role permissions
  const canManageCampaigns =
    currentRole === "ADMIN" || currentRole === "PRESIDENT" || currentRole === "TREASURER";
  const canDeleteCampaigns = currentRole === "ADMIN" || currentRole === "PRESIDENT";
  const canManageTasks =
    currentRole === "ADMIN" ||
    currentRole === "PRESIDENT" ||
    currentRole === "EVENT_MANAGER" ||
    currentRole === "VOLUNTEER";

  const [campaigns, setCampaigns] = useState<FundraiserCampaign[]>(MOCK_FUNDRAISERS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Campaign Modal State
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<FundraiserCampaign | null>(null);
  const [campaignForm, setCampaignForm] = useState<{
    title: string;
    description: string;
    targetAmount: number;
    raisedAmount: number;
    status: "ACTIVE" | "COMPLETED";
  }>({
    title: "",
    description: "",
    targetAmount: 50000,
    raisedAmount: 0,
    status: "ACTIVE",
  });

  // Delete Campaign Dialog State
  const [deleteCampaignDialogOpen, setDeleteCampaignDialogOpen] = useState(false);
  const [deletingCampaign, setDeletingCampaign] = useState<FundraiserCampaign | null>(null);

  // Task Modal State
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [targetCampaignId, setTargetCampaignId] = useState<string | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: "",
    assignedToName: "",
    dueDate: "2026-11-15",
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Task Status Toggle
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
    showToast("Volunteer task status updated!");
  };

  // Open Campaign Create Modal
  const openCreateCampaignModal = () => {
    setEditingCampaign(null);
    setCampaignForm({
      title: "",
      description: "",
      targetAmount: 50000,
      raisedAmount: 0,
      status: "ACTIVE",
    });
    setCampaignModalOpen(true);
  };

  // Open Campaign Edit Modal
  const openEditCampaignModal = (camp: FundraiserCampaign) => {
    setEditingCampaign(camp);
    setCampaignForm({
      title: camp.title,
      description: camp.description,
      targetAmount: camp.targetAmount,
      raisedAmount: camp.raisedAmount,
      status: camp.status,
    });
    setCampaignModalOpen(true);
  };

  // Save Campaign (Create or Edit)
  const handleSaveCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignForm.title) return;

    if (editingCampaign) {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === editingCampaign.id
            ? {
                ...c,
                ...campaignForm,
              }
            : c
        )
      );
      showToast(`Campaign "${campaignForm.title}" updated.`);
    } else {
      const newCampaign: FundraiserCampaign = {
        id: `camp_${Date.now()}`,
        ...campaignForm,
        tasks: [],
      };
      setCampaigns([newCampaign, ...campaigns]);
      showToast(`Campaign "${campaignForm.title}" launched successfully.`);
    }

    setCampaignModalOpen(false);
  };

  // Delete Campaign
  const openDeleteCampaignDialog = (camp: FundraiserCampaign) => {
    setDeletingCampaign(camp);
    setDeleteCampaignDialogOpen(true);
  };

  const handleConfirmDeleteCampaign = () => {
    if (!deletingCampaign) return;
    setCampaigns((prev) => prev.filter((c) => c.id !== deletingCampaign.id));
    setDeleteCampaignDialogOpen(false);
    showToast(`Campaign "${deletingCampaign.title}" removed.`);
  };

  // Open Task Modal
  const openAddTaskModal = (campId: string) => {
    setTargetCampaignId(campId);
    setTaskForm({
      title: "",
      assignedToName: "",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });
    setTaskModalOpen(true);
  };

  // Save Task
  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCampaignId || !taskForm.title) return;

    const newTask: VolunteerTask = {
      id: `task_${Date.now()}`,
      title: taskForm.title,
      status: "TODO",
      assignedToName: taskForm.assignedToName || "General Volunteer Pool",
      dueDate: taskForm.dueDate,
    };

    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === targetCampaignId
          ? {
              ...c,
              tasks: [...c.tasks, newTask],
            }
          : c
      )
    );

    setTaskModalOpen(false);
    showToast(`Task "${taskForm.title}" assigned successfully.`);
  };

  // Delete Task
  const handleDeleteTask = (campId: string, taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id === campId) {
          return {
            ...c,
            tasks: c.tasks.filter((t) => t.id !== taskId),
          };
        }
        return c;
      })
    );
    showToast("Task removed from board.");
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

        {canManageCampaigns && (
          <button
            onClick={openCreateCampaignModal}
            className="px-4 py-2.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Launch Campaign</span>
          </button>
        )}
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
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {camp.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-[#102B4C] mt-1">
                    {camp.title}
                  </h2>
                  <p className="text-xs text-slate-600 max-w-2xl mt-1">
                    {camp.description}
                  </p>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-400 block uppercase">
                      Funds Collected
                    </span>
                    <span className="text-2xl font-black text-slate-900">
                      {formatCurrency(camp.raisedAmount)}
                    </span>
                  </div>

                  {/* Campaign Action Buttons */}
                  <div className="flex items-center gap-1.5 pl-3 border-l border-slate-100">
                    {canManageCampaigns && (
                      <button
                        onClick={() => openEditCampaignModal(camp)}
                        title="Edit Campaign"
                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-blue-600 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                    {canDeleteCampaigns && (
                      <button
                        onClick={() => openDeleteCampaignDialog(camp)}
                        title="Delete Campaign"
                        className="p-2 rounded-xl border border-slate-200 hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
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
                  <span>₹0</span>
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
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-[#0879E8]">
                      {completedTasks} of {camp.tasks.length} Completed
                    </span>
                    {canManageTasks && (
                      <button
                        onClick={() => openAddTaskModal(camp.id)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0879E8] hover:bg-blue-100 text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Task</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {camp.tasks.length === 0 ? (
                    <div className="col-span-full p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                      No tasks assigned to this campaign yet. Click "Add Task" to assign responsibilities.
                    </div>
                  ) : (
                    camp.tasks.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => toggleTaskStatus(camp.id, task.id)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                          task.status === "DONE"
                            ? "bg-slate-50/70 border-slate-200"
                            : "bg-[#F4F9FF] border-blue-200 hover:border-[#0879E8]"
                        }`}
                      >
                        <div className="flex items-start gap-3 flex-1">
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

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                              task.status === "DONE"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {task.status}
                          </span>
                          {canManageTasks && (
                            <button
                              type="button"
                              onClick={(e) => handleDeleteTask(camp.id, task.id, e)}
                              title="Delete Task"
                              className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: CREATE / EDIT CAMPAIGN */}
      {campaignModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#102B4C] flex items-center gap-2">
                <Target className="w-4 h-4 text-[#0879E8]" />
                <span>{editingCampaign ? "Edit Campaign" : "Launch New Campaign"}</span>
              </h3>
              <button
                onClick={() => setCampaignModalOpen(false)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCampaign} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={campaignForm.title}
                  onChange={(e) => setCampaignForm({ ...campaignForm, title: e.target.value })}
                  placeholder="e.g. Annual Tech Symposium Bake Sale"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={campaignForm.description}
                  onChange={(e) => setCampaignForm({ ...campaignForm, description: e.target.value })}
                  placeholder="Provide campaign mission, timeline, and goals..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Goal (₹)</label>
                  <input
                    type="number"
                    min="100"
                    required
                    value={campaignForm.targetAmount}
                    onChange={(e) => setCampaignForm({ ...campaignForm, targetAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Raised Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={campaignForm.raisedAmount}
                    onChange={(e) => setCampaignForm({ ...campaignForm, raisedAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                <select
                  value={campaignForm.status}
                  onChange={(e) => setCampaignForm({ ...campaignForm, status: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCampaignModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0879E8] hover:bg-[#025ec4] rounded-xl shadow-md transition-all"
                >
                  {editingCampaign ? "Update Campaign" : "Create Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD VOLUNTEER TASK */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#102B4C] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#0879E8]" />
                <span>Assign Volunteer Responsibility</span>
              </h3>
              <button
                onClick={() => setTaskModalOpen(false)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Task Responsibility Title</label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g. Set up canopy tents and POS system"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Volunteer</label>
                <input
                  type="text"
                  value={taskForm.assignedToName}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedToName: e.target.value })}
                  placeholder="e.g. Ananya Iyer or Volunteer Pool"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Due Date</label>
                <input
                  type="date"
                  required
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0879E8] hover:bg-[#025ec4] rounded-xl shadow-md transition-all"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIALOG: DELETE CAMPAIGN */}
      {deleteCampaignDialogOpen && deletingCampaign && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Delete Campaign?</h3>
            <p className="text-xs text-slate-600 mb-6">
              Are you sure you want to delete <strong>{deletingCampaign.title}</strong>? All associated volunteer tasks will be removed.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteCampaignDialogOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCampaign}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all"
              >
                Delete Campaign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/context/AuthContext";
import { User, MembershipPlan, MembershipRecord, MemberProfile, RoleType } from "@/types";
import { membersApi } from "@/lib/api/members.api";
import { membershipsApi, CreateOrderResponse, MyMembershipResponse } from "@/lib/api/memberships.api";
import {
  Users,
  QrCode,
  CheckCircle2,
  XCircle,
  Search,
  Calendar,
  CreditCard,
  ShieldCheck,
  RefreshCw,
  Clock,
  ArrowRight,
  AlertCircle,
  Check,
  Plus,
  Edit,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function MembersManagementPage() {
  const { user, currentRole } = useAuth();

  // Role permissions
  const canManageMembers = currentRole === "ADMIN" || currentRole === "PRESIDENT" || currentRole === "SECRETARY";
  const canDeleteMembers = currentRole === "ADMIN" || currentRole === "PRESIDENT";

  // CRUD modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const [memberFormData, setMemberFormData] = useState<{
    name: string;
    email: string;
    studentId: string;
    roles: RoleType[];
    membershipStatus: "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED" | "EXPIRED";
    phone: string;
  }>({
    name: "",
    email: "",
    studentId: "",
    roles: ["MEMBER"],
    membershipStatus: "ACTIVE",
    phone: "",
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active tab state
  const [activeTab, setActiveTab] = useState<"plans" | "directory" | "checkin">("plans");

  // Real Database State
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [myMembershipData, setMyMembershipData] = useState<MyMembershipResponse | null>(null);
  const [directoryMembers, setDirectoryMembers] = useState<User[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [isLoadingDirectory, setIsLoadingDirectory] = useState(true);
  const [isLoadingMyMembership, setIsLoadingMyMembership] = useState(true);

  // Search and Door Validator State
  const [search, setSearch] = useState("");
  const [qrInput, setQrInput] = useState("");
  const [qrScanResult, setQrScanResult] = useState<{
    success: boolean;
    user?: User;
    message: string;
  } | null>(null);

  // Payment State
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSuccessMessage, setPaymentSuccessMessage] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  // Fetch real membership plans from MySQL backend
  const fetchPlans = useCallback(async () => {
    try {
      setIsLoadingPlans(true);
      const data = await membershipsApi.getPlans();
      setPlans(data);
    } catch (err) {
      console.error("Failed to load membership plans:", err);
    } finally {
      setIsLoadingPlans(false);
    }
  }, []);

  // Fetch current user's real membership from MySQL backend
  const fetchMyMembership = useCallback(async () => {
    try {
      setIsLoadingMyMembership(true);
      const data = await membershipsApi.getMyMembership();
      setMyMembershipData(data);
    } catch (err) {
      console.error("Failed to load user membership:", err);
    } finally {
      setIsLoadingMyMembership(false);
    }
  }, []);

  // Fetch real members directory from MySQL backend
  const fetchDirectory = useCallback(async () => {
    try {
      setIsLoadingDirectory(true);
      const data = await membersApi.getMembers();
      setDirectoryMembers(data);
    } catch (err) {
      console.error("Failed to load members directory:", err);
    } finally {
      setIsLoadingDirectory(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
    fetchMyMembership();
    fetchDirectory();
    loadRazorpayScript();
  }, [fetchPlans, fetchMyMembership, fetchDirectory]);

  // Initiate Razorpay Checkout
  const handleInitiatePayment = async (plan: MembershipPlan, isRenewal = false) => {
    setPaymentError(null);
    setPaymentSuccessMessage(null);
    setIsProcessingPayment(true);
    setSelectedPlanId(plan.id);

    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        throw new Error("Razorpay Checkout SDK failed to load. Please check your internet connection.");
      }

      // Step 1: Request backend order creation using trusted DB price
      const orderData: CreateOrderResponse | null = await membershipsApi.createPaymentOrder(plan.id, isRenewal);
      if (!orderData) {
        throw new Error("Unable to create payment order on the server.");
      }

      // Step 2: Configure Razorpay Checkout options
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "Skyline Student Association",
        description: `${plan.name} (${plan.durationMonths} Months)`,
        order_id: orderData.orderId,
        prefill: {
          name: user?.name || orderData.member?.fullName || "",
          email: user?.email || orderData.member?.email || "",
          contact: user?.phone || "",
        },
        theme: {
          color: "#0879E8",
        },
        modal: {
          ondismiss: () => {
            setIsProcessingPayment(false);
            setSelectedPlanId(null);
          },
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            setIsProcessingPayment(true);
            // Step 3: Cryptographic backend payment verification and activation
            const activatedMembership = await membershipsApi.verifyPayment({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              planId: plan.id,
              isRenewal,
            });

            setPaymentSuccessMessage(
              `Payment verified successfully. Membership is ACTIVE until ${new Date(
                activatedMembership.endDate
              ).toLocaleDateString()}. (Payment Ref: ${response.razorpay_payment_id})`
            );

            // Reload user membership and directory from MySQL
            await fetchMyMembership();
            await fetchDirectory();
          } catch (verificationErr: any) {
            setPaymentError(
              verificationErr.message || "Payment verification failed on the server. Please contact support."
            );
          } finally {
            setIsProcessingPayment(false);
            setSelectedPlanId(null);
          }
        },
      };

      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.on("payment.failed", (failedResponse: any) => {
        setPaymentError(
          failedResponse.error?.description || "Payment failed or was cancelled by the payment gateway."
        );
        setIsProcessingPayment(false);
        setSelectedPlanId(null);
      });

      razorpayInstance.open();
    } catch (err: any) {
      setPaymentError(err.message || "An unexpected error occurred while initiating payment.");
      setIsProcessingPayment(false);
      setSelectedPlanId(null);
    }
  };

  // Door QR Code / ID Validator
  const handleSimulateQrScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrInput.trim()) return;

    const query = qrInput.trim().toLowerCase();
    const matched = directoryMembers.find(
      (m) =>
        m.studentId?.toLowerCase() === query ||
        m.membershipId?.toLowerCase() === query ||
        m.email.toLowerCase() === query
    );

    if (matched) {
      if (matched.membershipStatus === "ACTIVE") {
        setQrScanResult({
          success: true,
          user: matched,
          message: `Active Member Verified. Welcome, ${matched.name}. Benefits and event discounts apply.`,
        });
      } else {
        setQrScanResult({
          success: false,
          user: matched,
          message: `Membership Inactive or Expired for ${matched.name}. Dues renewal required.`,
        });
      }
    } else {
      setQrScanResult({
        success: false,
        message: `No student membership found for code "${qrInput}". Not a registered club member.`,
      });
    }
  };

  const filteredMembers = directoryMembers.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.studentId?.toLowerCase().includes(search.toLowerCase()) ||
      m.membershipId?.toLowerCase().includes(search.toLowerCase())
  );

  const activeMembership = myMembershipData?.activeMembership;
  const isMemberActive = activeMembership?.status === "ACTIVE" && new Date(activeMembership.endDate) > new Date();

  // CRUD Handlers
  const openAddModal = () => {
    setMemberFormData({
      name: "",
      email: "",
      studentId: `STU-2026-${Math.floor(100 + Math.random() * 900)}`,
      roles: ["MEMBER"],
      membershipStatus: "ACTIVE",
      phone: "+91 98765 43210",
    });
    setIsAddModalOpen(true);
  };

  const handleSaveNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberFormData.name || !memberFormData.email) return;

    const newMember: User = {
      id: `usr_${Date.now()}`,
      name: memberFormData.name,
      email: memberFormData.email,
      phone: memberFormData.phone,
      studentId: memberFormData.studentId,
      roles: memberFormData.roles,
      status: memberFormData.membershipStatus === "ACTIVE" ? "ACTIVE" : "PENDING_VERIFICATION",
      membershipId: `SSA-2026-${Math.floor(100 + Math.random() * 900)}`,
      membershipStatus: memberFormData.membershipStatus as any,
      membershipValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    };

    setDirectoryMembers([newMember, ...directoryMembers]);
    setIsAddModalOpen(false);
    setToastMessage(`Member "${newMember.name}" registered successfully.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const openEditModal = (member: User) => {
    setSelectedMember(member);
    setMemberFormData({
      name: member.name,
      email: member.email,
      studentId: member.studentId || "",
      roles: member.roles || ["MEMBER"],
      membershipStatus: (member.membershipStatus || "ACTIVE") as any,
      phone: member.phone || "",
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    setDirectoryMembers((prev) =>
      prev.map((m) =>
        m.id === selectedMember.id
          ? {
              ...m,
              name: memberFormData.name,
              email: memberFormData.email,
              studentId: memberFormData.studentId,
              roles: memberFormData.roles,
              membershipStatus: memberFormData.membershipStatus as any,
              phone: memberFormData.phone,
            }
          : m
      )
    );
    setIsEditModalOpen(false);
    setToastMessage(`Member "${memberFormData.name}" updated successfully.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const openDeleteDialog = (member: User) => {
    setSelectedMember(member);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!selectedMember) return;
    setDirectoryMembers((prev) => prev.filter((m) => m.id !== selectedMember.id));
    setIsDeleteDialogOpen(false);
    setToastMessage(`Member record for "${selectedMember.name}" deleted.`);
    setTimeout(() => setToastMessage(null), 4000);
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

      {/* Top Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-900">
              Governance & Dues
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Skyline Student Association
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Membership Management & Gateway
          </h1>
          <p className="text-xs text-slate-600">
            Real-time membership plans, online Razorpay dues payment, automated ledger synchronization, and attendance validation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>{directoryMembers.length} Registered Members</span>
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab("plans")}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "plans"
              ? "border-[#0879E8] text-[#0879E8]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Plans & Dues Payment</span>
        </button>

        <button
          onClick={() => setActiveTab("directory")}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "directory"
              ? "border-[#0879E8] text-[#0879E8]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Member Directory</span>
        </button>

        <button
          onClick={() => setActiveTab("checkin")}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "checkin"
              ? "border-[#0879E8] text-[#0879E8]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Door Verification</span>
        </button>
      </div>

      {/* Notifications */}
      {paymentSuccessMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="font-semibold">{paymentSuccessMessage}</span>
        </div>
      )}

      {paymentError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <span className="font-semibold">{paymentError}</span>
        </div>
      )}

      {/* TAB 1: MEMBERSHIP PLANS & PAYMENT */}
      {activeTab === "plans" && (
        <div className="space-y-6">
          {/* Current Membership Status Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Account Standing
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {myMembershipData?.member?.fullName || user?.name || "Student Account"}
                </h3>
                <p className="text-xs text-slate-500">
                  {myMembershipData?.member?.email || user?.email}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    isMemberActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {isMemberActive ? "Active" : activeMembership ? activeMembership.status : "No Active Plan"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Membership Number
                </span>
                <span className="font-mono font-bold text-slate-800 text-sm">
                  {myMembershipData?.member?.membershipNumber || "Pending Assignment"}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Current Plan
                </span>
                <span className="font-bold text-slate-800 text-sm">
                  {activeMembership?.plan?.name || "None Selected"}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Valid Until
                </span>
                <span className="font-bold text-slate-800 text-sm">
                  {activeMembership?.endDate
                    ? new Date(activeMembership.endDate).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "Not Applicable"}
                </span>
              </div>
            </div>
          </div>

          {/* Membership Plans Grid */}
          <div>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#102B4C]">Available Membership Plans</h2>
              <p className="text-xs text-slate-600">
                Select an official organization membership plan to complete payment via Razorpay. All dues are securely deposited into the association treasury.
              </p>
            </div>

            {isLoadingPlans ? (
              <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
                <RefreshCw className="w-6 h-6 animate-spin text-[#0879E8] mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-600">Loading verified membership plans from database...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map((plan) => {
                  const isCurrentPlan = activeMembership?.planId === plan.id && isMemberActive;
                  const priceFormatted = Number(plan.price).toLocaleString("en-IN");
                  const perksList = plan.perks ? plan.perks.split(",").map((p) => p.trim()) : [];

                  return (
                    <div
                      key={plan.id}
                      className={`bg-white rounded-3xl border p-6 flex flex-col justify-between transition-all ${
                        isCurrentPlan
                          ? "border-[#0879E8] ring-2 ring-[#0879E8]/20 shadow-md"
                          : "border-slate-200 shadow-sm hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                            {plan.durationMonths} Months Duration
                          </span>
                          {isCurrentPlan && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                              Current Plan
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-900 mb-1">
                          {plan.name}
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed mb-4 min-h-[36px]">
                          {plan.description || "Official membership plan for Skyline Student Association."}
                        </p>

                        <div className="border-t border-b border-slate-100 py-4 mb-4">
                          <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-black text-[#102B4C]">
                              INR {priceFormatted}
                            </span>
                            <span className="text-xs font-semibold text-slate-400">
                              / {plan.durationMonths} mos
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2 mb-6">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Included Benefits:
                          </span>
                          {perksList.length > 0 ? (
                            perksList.map((perk, i) => (
                              <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                                <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                                <span>{perk}</span>
                              </div>
                            ))
                          ) : (
                            <div className="flex items-start gap-2 text-xs text-slate-700">
                              <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                              <span>Full voting and association rights</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isProcessingPayment || !plan.isActive}
                        onClick={() => handleInitiatePayment(plan, Boolean(isCurrentPlan))}
                        className={`w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                          isCurrentPlan
                            ? "bg-slate-900 hover:bg-slate-800 text-white shadow-sm"
                            : "bg-[#0879E8] hover:bg-[#025ec4] text-white shadow-md"
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {isProcessingPayment && selectedPlanId === plan.id ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Processing Gateway Order...</span>
                          </>
                        ) : isCurrentPlan ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Renew Membership Plan</span>
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Subscribe via Razorpay</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: REAL MEMBER DIRECTORY */}
      {activeTab === "directory" && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search registered members by name, student ID, email, or card number..."
                className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0879E8]"
              />
            </div>
            {canManageMembers && (
              <button
                onClick={openAddModal}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 flex-shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Member</span>
              </button>
            )}
          </div>

          {isLoadingDirectory ? (
            <div className="p-8 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-[#0879E8] mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-600">Loading members from MySQL...</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
              {filteredMembers.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No members matched your search criteria.
                </div>
              ) : (
                filteredMembers.map((member) => (
                  <div
                    key={member.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#102B4C] text-white font-bold flex items-center justify-center text-xs flex-shrink-0">
                        {member.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-900 text-xs">{member.name}</p>
                          {member.studentId && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {member.studentId}
                            </span>
                          )}
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {member.roles?.[0] || "MEMBER"}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">{member.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="text-right hidden sm:block">
                        <span className="text-[10px] font-bold text-slate-400 block">
                          Card #{member.membershipId || "SSA-2026"}
                        </span>
                        {member.membershipValidUntil && (
                          <span className="text-[11px] font-semibold text-slate-600">
                            Valid until {new Date(member.membershipValidUntil).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                          member.membershipStatus === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {member.membershipStatus}
                      </span>

                      {/* CRUD Actions */}
                      {canManageMembers && (
                        <button
                          onClick={() => openEditModal(member)}
                          title="Edit Member"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canDeleteMembers && (
                        <button
                          onClick={() => openDeleteDialog(member)}
                          title="Delete Member"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DOOR QR / ID CHECK-IN VALIDATOR */}
      {activeTab === "checkin" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#0879E8]" />
                <span>Door Check-in Validator</span>
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                Live Scanner
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Verify student dues standing for event entrance. Enter Student ID, Membership Card Number, or student email.
            </p>

            <form onSubmit={handleSimulateQrScan} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Student ID or Membership Card Number
                </label>
                <input
                  type="text"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder="e.g. SSA-2026-MEMB-05 or member@skyline.org"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Verify & Check In</span>
              </button>
            </form>

            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Quick Test IDs (From Database):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {directoryMembers.slice(0, 3).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setQrInput(m.membershipId || m.email)}
                    className="text-[11px] font-mono px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700"
                  >
                    {m.membershipId || m.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            {qrScanResult ? (
              <div
                className={`p-6 rounded-3xl border text-xs space-y-3 h-full flex flex-col justify-center ${
                  qrScanResult.success
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-red-50 border-red-200 text-red-900"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  {qrScanResult.success ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  )}
                  <span>{qrScanResult.success ? "Check-in Approved" : "Check-in Blocked"}</span>
                </div>
                <p className="text-xs leading-relaxed">{qrScanResult.message}</p>
                {qrScanResult.user && (
                  <div className="pt-3 border-t border-emerald-200/60 text-xs space-y-1">
                    <p>
                      <strong>Member:</strong> {qrScanResult.user.name}
                    </p>
                    <p>
                      <strong>Card ID:</strong> {qrScanResult.user.membershipId}
                    </p>
                    <p>
                      <strong>Status:</strong> {qrScanResult.user.membershipStatus}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 text-slate-400 text-xs h-full flex flex-col items-center justify-center text-center">
                <QrCode className="w-8 h-8 text-slate-300 mb-2" />
                <p>Scanner standby. Enter an ID on the left to validate member status.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ADD MEMBER */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#102B4C] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#0879E8]" />
                <span>Register New Member</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewMember} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={memberFormData.name}
                  onChange={(e) => setMemberFormData({ ...memberFormData, name: e.target.value })}
                  placeholder="e.g. Diya Nair"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={memberFormData.email}
                    onChange={(e) => setMemberFormData({ ...memberFormData, email: e.target.value })}
                    placeholder="student@skyline.org"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Student ID</label>
                  <input
                    type="text"
                    required
                    value={memberFormData.studentId}
                    onChange={(e) => setMemberFormData({ ...memberFormData, studentId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Role Assignment</label>
                  <select
                    value={memberFormData.roles[0] || "MEMBER"}
                    onChange={(e) =>
                      setMemberFormData({ ...memberFormData, roles: [e.target.value as RoleType] })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  >
                    <option value="MEMBER">Member</option>
                    <option value="VOLUNTEER">Volunteer</option>
                    <option value="EVENT_MANAGER">Event Manager</option>
                    <option value="TREASURER">Treasurer</option>
                    <option value="SECRETARY">Secretary</option>
                    <option value="PRESIDENT">President</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Membership Status</label>
                  <select
                    value={memberFormData.membershipStatus}
                    onChange={(e) =>
                      setMemberFormData({
                        ...memberFormData,
                        membershipStatus: e.target.value as any,
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PENDING_VERIFICATION">PENDING VERIFICATION</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                    <option value="EXPIRED">EXPIRED</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0879E8] hover:bg-[#025ec4] rounded-xl shadow-md transition-all"
                >
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT MEMBER */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#102B4C] flex items-center gap-2">
                <Edit className="w-4 h-4 text-[#0879E8]" />
                <span>Edit Member Details</span>
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateMember} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={memberFormData.name}
                  onChange={(e) => setMemberFormData({ ...memberFormData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={memberFormData.email}
                    onChange={(e) => setMemberFormData({ ...memberFormData, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Student ID</label>
                  <input
                    type="text"
                    required
                    value={memberFormData.studentId}
                    onChange={(e) => setMemberFormData({ ...memberFormData, studentId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Role</label>
                  <select
                    value={memberFormData.roles[0] || "MEMBER"}
                    onChange={(e) =>
                      setMemberFormData({ ...memberFormData, roles: [e.target.value as RoleType] })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  >
                    <option value="MEMBER">Member</option>
                    <option value="VOLUNTEER">Volunteer</option>
                    <option value="EVENT_MANAGER">Event Manager</option>
                    <option value="TREASURER">Treasurer</option>
                    <option value="SECRETARY">Secretary</option>
                    <option value="PRESIDENT">President</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Membership Status</label>
                  <select
                    value={memberFormData.membershipStatus}
                    onChange={(e) =>
                      setMemberFormData({
                        ...memberFormData,
                        membershipStatus: e.target.value as any,
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PENDING_VERIFICATION">PENDING VERIFICATION</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                    <option value="EXPIRED">EXPIRED</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0879E8] hover:bg-[#025ec4] rounded-xl shadow-md transition-all"
                >
                  Update Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIALOG: DELETE MEMBER */}
      {isDeleteDialogOpen && selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Delete Member Record?</h3>
            <p className="text-xs text-slate-600 mb-6">
              Are you sure you want to delete <strong>{selectedMember.name}</strong> ({selectedMember.email})? This action will revoke their campus membership access.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteDialogOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all"
              >
                Delete Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

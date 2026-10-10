import { apiClient } from "./client";
import { MembershipPlan, MembershipRecord, MemberProfile } from "@/types";

export interface CreateOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  plan: {
    id: string;
    name: string;
    price: number;
    currency: string;
    durationMonths: number;
  };
  member: {
    id: string;
    fullName: string;
    email: string;
    membershipNumber: string;
  };
}

export interface MyMembershipResponse {
  member: MemberProfile | null;
  activeMembership: MembershipRecord | null;
  memberships: MembershipRecord[];
}

export const membershipsApi = {
  async getPlans(): Promise<MembershipPlan[]> {
    const res = await apiClient<MembershipPlan[]>("/memberships/plans");
    if (res.data && Array.isArray(res.data)) {
      return res.data;
    }
    return [];
  },

  async getMyMembership(): Promise<MyMembershipResponse | null> {
    const res = await apiClient<MyMembershipResponse>("/memberships/my");
    return res.data || null;
  },

  async createPaymentOrder(planId: string, isRenewal = false): Promise<CreateOrderResponse | null> {
    const res = await apiClient<CreateOrderResponse>("/memberships/create-order", {
      method: "POST",
      body: JSON.stringify({ planId, isRenewal }),
    });

    if (res.error) {
      throw new Error(res.error);
    }

    return res.data;
  },

  async verifyPayment(params: {
    orderId: string;
    paymentId: string;
    signature: string;
    planId: string;
    isRenewal?: boolean;
  }): Promise<MembershipRecord> {
    const res = await apiClient<MembershipRecord>("/memberships/verify-payment", {
      method: "POST",
      body: JSON.stringify(params),
    });

    if (res.error || !res.data) {
      throw new Error(res.error || "Payment signature verification failed");
    }

    return res.data;
  },

  async renewMembership(membershipId: string): Promise<MembershipRecord> {
    const res = await apiClient<MembershipRecord>(`/memberships/${membershipId}/renew`, {
      method: "PATCH",
    });

    if (res.error || !res.data) {
      throw new Error(res.error || "Failed to renew membership");
    }

    return res.data;
  },
};

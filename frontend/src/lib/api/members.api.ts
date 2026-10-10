import { apiClient } from "./client";
import { User } from "@/types";
import { MOCK_MEMBERS } from "@/lib/mocks/members.mock";

export const membersApi = {
  async getMembers(params?: { search?: string; status?: string; role?: string }): Promise<User[]> {
    const res = await apiClient<User[]>("/members", { params: params as any });
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return MOCK_MEMBERS;
  },

  async getMemberById(id: string): Promise<User | null> {
    const res = await apiClient<User>(`/members/${id}`);
    if (res.data) {
      return res.data;
    }
    return MOCK_MEMBERS.find((m) => m.id === id || m.membershipId === id) || null;
  },

  async updateMemberStatus(id: string, status: "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED"): Promise<boolean> {
    const res = await apiClient<{ success: boolean }>(`/members/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return res.data?.success ?? true;
  },
};

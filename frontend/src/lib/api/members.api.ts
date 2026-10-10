import { apiClient } from "./client";
import { User } from "@/types";

interface MembersResponse {
  items: Array<{
    id: string;
    membershipNumber: string;
    fullName: string;
    email: string;
    phone?: string;
    studentId?: string;
    department?: string;
    yearOfStudy?: number;
    status: string;
    joinDate: string;
    memberships?: Array<{
      id: string;
      status: string;
      endDate: string;
      plan?: { name: string };
    }>;
  }>;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const membersApi = {
  async getMembers(params?: { search?: string; status?: string; role?: string }): Promise<User[]> {
    const res = await apiClient<MembersResponse | User[]>("/members", { params: params as any });

    if (res.data) {
      const items = "items" in res.data ? res.data.items : (Array.isArray(res.data) ? res.data : []);
      return items.map((m: any) => ({
        id: m.id,
        name: m.fullName || m.name || "Member",
        email: m.email,
        phone: m.phone,
        status: (m.status === "ACTIVE" ? "ACTIVE" : "PENDING_VERIFICATION") as any,
        roles: ["MEMBER" as const],
        membershipId: m.membershipNumber || m.membershipId,
        membershipStatus: (m.memberships?.[0]?.status || m.status || "ACTIVE") as any,
        membershipValidUntil: m.memberships?.[0]?.endDate || m.membershipValidUntil,
        studentId: m.studentId,
      }));
    }

    return [];
  },

  async getMemberById(id: string): Promise<User | null> {
    const res = await apiClient<any>(`/members/${id}`);
    if (res.data) {
      const m = res.data;
      return {
        id: m.id,
        name: m.fullName || m.name,
        email: m.email,
        phone: m.phone,
        status: m.status,
        roles: ["MEMBER"],
        membershipId: m.membershipNumber || m.membershipId,
        membershipStatus: m.memberships?.[0]?.status || m.status,
        membershipValidUntil: m.memberships?.[0]?.endDate,
        studentId: m.studentId,
      };
    }
    return null;
  },

  async updateMemberStatus(id: string, status: "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED"): Promise<boolean> {
    const res = await apiClient<{ success: boolean }>(`/members/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return res.data?.success ?? false;
  },
};

import { apiClient } from "./client";
import { Announcement, MOCK_ANNOUNCEMENTS } from "@/lib/mocks/announcements.mock";

export const announcementsApi = {
  async getAnnouncements(): Promise<Announcement[]> {
    const res = await apiClient<Announcement[]>("/announcements");
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return MOCK_ANNOUNCEMENTS;
  },

  async createAnnouncement(announcement: Partial<Announcement>): Promise<Announcement> {
    const res = await apiClient<Announcement>("/announcements", {
      method: "POST",
      body: JSON.stringify(announcement),
    });
    if (res.data) {
      return res.data;
    }
    return {
      ...(announcement as Announcement),
      id: `ANN-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toISOString(),
    };
  },
};

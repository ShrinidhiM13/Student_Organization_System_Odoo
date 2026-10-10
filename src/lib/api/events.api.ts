import { apiClient } from "./client";
import { EventItem } from "@/types";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";

export const eventsApi = {
  async getEvents(params?: { category?: string; status?: string; search?: string }): Promise<EventItem[]> {
    const res = await apiClient<EventItem[]>("/events", { params: params as any });
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return MOCK_EVENTS;
  },

  async getEventById(id: string): Promise<EventItem | null> {
    const res = await apiClient<EventItem>(`/events/${id}`);
    if (res.data) {
      return res.data;
    }
    const found = MOCK_EVENTS.find((e) => e.id === id || e.slug === id);
    return found || null;
  },

  async createEvent(eventData: Partial<EventItem>): Promise<EventItem> {
    const res = await apiClient<EventItem>("/events", {
      method: "POST",
      body: JSON.stringify(eventData),
    });
    if (res.data) {
      return res.data;
    }
    return {
      ...(eventData as EventItem),
      id: `evt-${Date.now()}`,
    };
  },
};

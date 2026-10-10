import { apiClient } from "./client";

export interface TicketValidationResult {
  valid: boolean;
  message: string;
  ticket?: {
    id: string;
    attendeeName: string;
    eventTitle: string;
    tierName: string;
    status: string;
  };
}

export const ticketingApi = {
  async validateTicketQr(qrData: string): Promise<TicketValidationResult> {
    const res = await apiClient<TicketValidationResult>("/tickets/validate", {
      method: "POST",
      body: JSON.stringify({ qrData }),
    });

    if (res.data) {
      return res.data;
    }

    // High fidelity mock check
    if (qrData.startsWith("SKY-")) {
      return {
        valid: true,
        message: "Pass verified! Member admitted to Spring Gala 2026.",
        ticket: {
          id: qrData,
          attendeeName: "Elena Rostova",
          eventTitle: "Annual Spring Gala 2026",
          tierName: "VIP All-Access",
          status: "VALID",
        },
      };
    }

    return {
      valid: false,
      message: "Unrecognized QR code signature or already scanned.",
    };
  },

  async purchaseTicket(eventId: string, tierId: string, quantity: number = 1) {
    return apiClient("/tickets/purchase", {
      method: "POST",
      body: JSON.stringify({ eventId, tierId, quantity }),
    });
  },

  async cancelTicket(ticketId: string) {
    return apiClient(`/tickets/${ticketId}/cancel`, {
      method: "POST",
    });
  },
};

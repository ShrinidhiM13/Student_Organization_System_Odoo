import { z } from "zod";

export const ticketOrderItemSchema = z.object({
  tierId: z.string().uuid("Invalid tier ID"),
  quantity: z.number().int().min(1).max(10).default(1),
  attendeeName: z.string().trim().min(2, "Attendee name is required").max(100),
  attendeeEmail: z.string().trim().email("Valid attendee email is required"),
});

export const createTicketOrderSchema = z.object({
  eventId: z.string().uuid("Invalid event ID"),
  items: z.array(ticketOrderItemSchema).min(1, "At least one ticket must be ordered"),
  paymentProvider: z
    .enum(["RAZORPAY", "CASH", "BANK_TRANSFER", "MANUAL"])
    .default("MANUAL"),
  transactionRef: z.string().trim().max(100).optional(),
});

export type CreateTicketOrderInput = z.infer<typeof createTicketOrderSchema>;

export const checkInTicketSchema = z.object({
  ticketCode: z.string().trim().min(3, "Ticket code is required").max(50),
});

export type CheckInTicketInput = z.infer<typeof checkInTicketSchema>;

export const orderIdParamSchema = z.object({
  id: z.string().uuid("Invalid order ID"),
});

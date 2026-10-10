import { z } from "zod";

export const updateOrganizationProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Organization name must be at least 2 characters" })
    .max(120, { message: "Organization name cannot exceed 120 characters" })
    .optional(),
  code: z
    .string()
    .trim()
    .max(30, { message: "Code cannot exceed 30 characters" })
    .optional()
    .nullable(),
  description: z
    .string()
    .trim()
    .max(2000, { message: "Description cannot exceed 2000 characters" })
    .optional()
    .nullable(),
  email: z
    .string()
    .trim()
    .email({ message: "A valid contact email is required" })
    .optional()
    .nullable(),
  phone: z
    .string()
    .trim()
    .max(30, { message: "Phone number cannot exceed 30 characters" })
    .optional()
    .nullable(),
  website: z
    .string()
    .trim()
    .url({ message: "Website must be a valid URL" })
    .optional()
    .nullable()
    .or(z.literal("")),
  logoUrl: z
    .string()
    .trim()
    .url({ message: "Logo must be a valid URL" })
    .optional()
    .nullable()
    .or(z.literal("")),
  university: z
    .string()
    .trim()
    .max(120, { message: "University affiliation cannot exceed 120 characters" })
    .optional()
    .nullable(),
  address: z
    .string()
    .trim()
    .max(255, { message: "Address cannot exceed 255 characters" })
    .optional()
    .nullable(),
});

export type UpdateOrganizationProfileInput = z.infer<
  typeof updateOrganizationProfileSchema
>;

export interface OrganizationProfileDTO {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  logoUrl?: string | null;
  university?: string | null;
  address?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

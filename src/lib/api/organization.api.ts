import { apiClient } from "./client";
import { OrganizationProfile } from "@/types";

export const organizationApi = {
  async getProfile() {
    return apiClient<OrganizationProfile>("/organization", {
      method: "GET",
    });
  },

  async updateProfile(profile: Partial<OrganizationProfile>) {
    return apiClient<OrganizationProfile>("/organization", {
      method: "PUT",
      body: JSON.stringify(profile),
    });
  },
};

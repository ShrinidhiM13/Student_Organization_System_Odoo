import { apiClient } from "./client";
import { FundraiserCampaign } from "@/types";
import { MOCK_FUNDRAISERS } from "@/lib/mocks/fundraisers.mock";

export const fundraisingApi = {
  async getCampaigns(): Promise<FundraiserCampaign[]> {
    const res = await apiClient<FundraiserCampaign[]>("/fundraising");
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return MOCK_FUNDRAISERS;
  },

  async donate(campaignId: string, amount: number) {
    return apiClient(`/fundraising/${campaignId}/donations`, {
      method: "POST",
      body: JSON.stringify({ amount }),
    });
  },
};

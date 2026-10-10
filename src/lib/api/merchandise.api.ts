import { apiClient } from "./client";
import { MerchItem } from "@/types";
import { MOCK_MERCHANDISE } from "@/lib/mocks/merchandise.mock";

export const merchandiseApi = {
  async getProducts(): Promise<MerchItem[]> {
    const res = await apiClient<MerchItem[]>("/merchandise/products");
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return MOCK_MERCHANDISE;
  },

  async getProductById(id: string): Promise<MerchItem | null> {
    const res = await apiClient<MerchItem>(`/merchandise/products/${id}`);
    if (res.data) {
      return res.data;
    }
    return MOCK_MERCHANDISE.find((m) => m.id === id) || null;
  },
};

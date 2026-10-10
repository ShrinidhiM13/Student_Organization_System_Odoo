import { apiClient } from "./client";

export interface UploadResponse {
  url: string;
  secureUrl: string;
  publicId: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
}

export const uploadApi = {
  /**
   * Upload an image from a Data URL (base64) or remote URL to Cloudinary
   */
  async uploadImage(image: string, folder: string = "skyline/receipts") {
    return apiClient<UploadResponse>("/upload/image", {
      method: "POST",
      body: JSON.stringify({ image, folder }),
    });
  },

  /**
   * Upload a raw File using FormData to Cloudinary
   */
  async uploadFile(file: File, folder: string = "skyline/receipts") {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    let token: string | null = null;
    if (typeof window !== "undefined") {
      token = localStorage.getItem("skyline_access_token");
    }

    try {
      const response = await fetch("/api/v1/upload/image", {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      if (response.ok) {
        const json = await response.json();
        return { data: (json.data || json) as UploadResponse, error: null };
      }

      const errJson = await response.json().catch(() => null);
      return {
        data: null,
        error: errJson?.message || `Upload failed with status ${response.status}`,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : "Upload network error",
      };
    }
  },
};

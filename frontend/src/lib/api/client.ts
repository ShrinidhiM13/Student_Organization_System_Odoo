// ==============================================================================
// SKYLINE STUDENT ORG - API CLIENT & SEPARATED BACKEND ADAPTER
// ==============================================================================

const API_BASE_URL =
  typeof window !== "undefined"
    ? "/api/v1"
    : `${process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"}/api/v1`;

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<{ data: T | null; error: string | null; isMock: boolean }> {
  const { params, headers, ...rest } = options;
  
  let url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  if (params) {
    const searchParams = new URLSearchParams(params);
    url += `?${searchParams.toString()}`;
  }

  // Retrieve JWT access token from localStorage if client-side
  let token: string | null = null;
  if (typeof window !== "undefined") {
    token = localStorage.getItem("skyline_access_token");
  }

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string>),
  };

  try {
    const response = await fetch(url, {
      ...rest,
      headers: defaultHeaders,
    });

    if (response.ok) {
      const json = await response.json();
      return { data: json.data || json, error: null, isMock: false };
    }

    const errJson = await response.json().catch(() => null);
    const errorMessage = errJson?.message || `Request failed with status ${response.status}`;
    return { data: null, error: errorMessage, isMock: false };
  } catch (networkError) {
    // When backend server is unreachable or offline, report connection error
    // so caller can gracefully use the isolated frontend mock adapter
    return {
      data: null,
      error: networkError instanceof Error ? networkError.message : "Network request failed",
      isMock: true,
    };
  }
}

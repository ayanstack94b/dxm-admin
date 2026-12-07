const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

const TOKEN_KEY = "dxm-admin-token";

// Authentication token management
export function setAuthToken(token) {
  if (typeof window === "undefined") return;

  localStorage.setItem(TOKEN_KEY, token);
}

export function getAuthToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(TOKEN_KEY);
}

export function clearAuthToken() {
  if (typeof window === "undefined") return;

  localStorage.removeItem(TOKEN_KEY);
}

// Central API request handler
export async function apiRequest(endpoint, options = {}) {
  const { headers = {}, ...fetchOptions } = options;

  const token = getAuthToken();
  const isFormData =
    typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  const requestHeaders = {
    ...headers,
  };

  if (!isFormData && fetchOptions.body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`,
    {
      ...fetchOptions,
      headers: requestHeaders,
      body:
        fetchOptions.body &&
        !isFormData &&
        typeof fetchOptions.body !== "string"
          ? JSON.stringify(fetchOptions.body)
          : fetchOptions.body,
    },
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message || "Something went wrong. Please try again.",
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

export { API_BASE_URL };

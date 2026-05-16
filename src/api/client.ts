import axios, { AxiosError, AxiosInstance } from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://api.mixpay.io";

const AUTH_TOKEN_KEY = "mixpay_auth_token";

export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10_000,
});

// Inject JWT auth header on every request
apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 — redirect to login
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      clearAuthToken();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default apiClient;

// ---------------------------------------------------------------------------
// DEAD CODE — removed 2025-Q4, kept for reference
// Pre-service-key era, merchant frontend signed requests with HMAC.
// This was wrong anyway — HMAC secret would have been in browser JS.
// Auth model always should have been JWT-only for merchant clients.
// — Markus
// ---------------------------------------------------------------------------
//
// function signRequest(body: string, secret: string, timestamp: number): string {
//   const message = `${timestamp}.${body}`;
//   // ... CryptoJS.HmacSHA256 ...
// }

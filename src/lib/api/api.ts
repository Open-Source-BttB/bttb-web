import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import { config } from "@/config/environment";
import { RequestCookie } from "next/dist/compiled/@edge-runtime/cookies";

const isServer = typeof window === "undefined";

// Extend the axios request config to include our custom properties
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

class ApiClient {
  private api: AxiosInstance;
  private refreshPromise: Promise<void> | null = null;
  private isRefreshing = false;

  constructor() {
    // Use server URL if available and running on server
    const baseURL =
      isServer && process.env.NEXT_PUBLIC_SERVER_API_URL
        ? process.env.NEXT_PUBLIC_SERVER_API_URL
        : config.api.url;

    console.log("ApiClient: Environment Debug:", {
      isServer,
      NEXT_PUBLIC_SERVER_API_URL: process.env.NEXT_PUBLIC_SERVER_API_URL,
      NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
      configApiUrl: config.api.url,
      finalBaseURL: baseURL,
    });

    console.log(
      `ApiClient: Initializing with baseURL: ${baseURL} (${isServer ? "server" : "client"})`
    );

    this.api = axios.create({
      baseURL,
      withCredentials: true,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as ExtendedAxiosRequestConfig;

        // On server side, just pass through the error with detailed logging
        if (isServer) {
          console.error("ApiClient: Server side error:", {
            status: error.response?.status,
            url: originalRequest.url,
            baseURL: originalRequest.baseURL,
            error: error.message,
            code: error.code,
            fullConfig: {
              method: originalRequest.method,
              headers: originalRequest.headers,
              withCredentials: originalRequest.withCredentials,
              url: originalRequest.url,
              baseURL: originalRequest.baseURL,
            },
          });
          return Promise.reject(error);
        }

        // Don't retry if:
        // 1. It's not a 401
        // 2. It's already been retried
        // 3. It's a refresh token request itself
        if (
          error.response?.status !== 401 ||
          originalRequest._retry ||
          originalRequest.url === "/auth/refresh"
        ) {
          return Promise.reject(error);
        }

        try {
          originalRequest._retry = true;

          if (!this.refreshPromise) {
            this.isRefreshing = true;
            console.log("ApiClient: Refreshing token");
            this.refreshPromise = this.refreshToken().finally(() => {
              this.refreshPromise = null;
              this.isRefreshing = false;
            });
          }

          await this.refreshPromise;

          // After successful refresh, retry the original request
          return this.api(originalRequest);
        } catch (refreshError) {
          // If refresh failed and we're not already refreshing, redirect to login
          if (!this.isRefreshing && typeof window !== "undefined") {
            window.location.href = "/login?reason=session_expired";
          }
          return Promise.reject(refreshError);
        }
      }
    );
  }

  private async refreshToken() {
    await this.api.post("/auth/refresh");
  }

  private async injectCookies(
    config?: AxiosRequestConfig
  ): Promise<AxiosRequestConfig> {
    if (!isServer) return config || {};

    try {
      const { cookies } = await import("next/headers");
      const cookieStore = await cookies();

      // Get all cookies
      const allCookies: RequestCookie[] = cookieStore.getAll();

      // Convert cookies array to cookie string, preserving domain info
      const cookieString = allCookies
        .map((cookie: RequestCookie) => {
          return `${cookie.name}=${cookie.value}`;
        })
        .join("; ");

      return {
        ...config,
        headers: {
          ...(config?.headers || {}),
          Cookie: cookieString,
        },
      };
    } catch (error) {
      console.error("ApiClient: Failed to inject cookies:", error);
      return config || {};
    }
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const finalConfig = await this.injectCookies(config);
    const res = await this.api.get<T>(url, finalConfig);
    return res.data;
  }

  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const finalConfig = await this.injectCookies(config);
    const res = await this.api.post<T>(url, data, finalConfig);
    return res.data;
  }

  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const finalConfig = await this.injectCookies(config);
    const res = await this.api.put<T>(url, data, finalConfig);
    return res.data;
  }

  async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const finalConfig = await this.injectCookies(config);
    const res = await this.api.patch<T>(url, data, finalConfig);
    return res.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const finalConfig = await this.injectCookies(config);
    const res = await this.api.delete<T>(url, finalConfig);
    return res.data;
  }
}

export const api = new ApiClient();

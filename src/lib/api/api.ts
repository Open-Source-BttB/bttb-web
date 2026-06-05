import { config } from '@/config/environment'
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios'
import { RequestCookie } from 'next/dist/compiled/@edge-runtime/cookies'
import { ChatInput, MessageItem } from '../assistant'

const isServer = typeof window === 'undefined'

export function isPublicApiUrl(url: string | undefined): boolean {
	if (!url) return false
	return url.includes('/public/')
}

// Extend the axios request config to include our custom properties
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}
interface ExtendedFetchInit extends RequestInit {
  _retry?: boolean
}
export interface SSEData {
  event?: string
  data: any
}

type FetchResponseError = Error & {
  status: number
  payload: Record<string, unknown>
}

async function throwIfFetchNotOk(
  res: Response,
  fallbackMessage = 'Request failed',
): Promise<void> {
  if (res.ok) return

  const text = await res.text()
  let payload: Record<string, unknown> = {}
  try {
    payload = JSON.parse(text) as Record<string, unknown>
  } catch {
    if (text) payload = { message: text }
  }

  const message =
    (typeof payload.message === 'string' ? payload.message : null) ||
    (typeof payload.error === 'string' ? payload.error : null) ||
    `${fallbackMessage}: ${res.status}`

  const err = new Error(message) as FetchResponseError
  err.status = res.status
  err.payload = payload
  throw err
}

class ApiClient {
  private api: AxiosInstance
  private refreshPromise: Promise<void> | null = null
  private isRefreshing = false
  private currentFetchController: AbortController | null = null

  constructor() {
    // Use server URL if available and running on server
    const baseURL =
      isServer && process.env.NEXT_PUBLIC_SERVER_API_URL ? process.env.NEXT_PUBLIC_SERVER_API_URL : config.api.url

    console.log('ApiClient: Environment Debug:', {
      isServer,
      NEXT_PUBLIC_SERVER_API_URL: process.env.NEXT_PUBLIC_SERVER_API_URL,
      NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
      configApiUrl: config.api.url,
      finalBaseURL: baseURL,
    })

    console.log(`ApiClient: Initializing with baseURL: ${baseURL} (${isServer ? 'server' : 'client'})`)

    this.api = axios.create({
      baseURL,
      withCredentials: true,
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as ExtendedAxiosRequestConfig

        // On server side, just pass through the error with detailed logging
        if (isServer) {
          // console.warn('ApiClient: Server side error:', {
          //   status: error.response?.status,
          //   url: originalRequest.url,
          //   baseURL: originalRequest.baseURL,
          //   error: error.message,
          //   code: error.code,
          //   fullConfig: {
          //     method: originalRequest.method,
          //     headers: originalRequest.headers,
          //     withCredentials: originalRequest.withCredentials,
          //     url: originalRequest.url,
          //     baseURL: originalRequest.baseURL,
          //   },
          // })
          return Promise.reject(error)
        }

        // Don't retry if:
        // 1. It's not a 401
        // 2. It's already been retried
        // 3. It's a refresh token request itself
        if (
          error.response?.status !== 401 ||
          originalRequest._retry ||
          originalRequest.url === '/auth/refresh' ||
          isPublicApiUrl(originalRequest.url)
        ) {
          return Promise.reject(error)
        }

        try {
          originalRequest._retry = true

          if (!this.refreshPromise) {
            this.isRefreshing = true
            console.log('ApiClient: Refreshing token')
            this.refreshPromise = this.refreshToken().finally(() => {
              this.refreshPromise = null
              this.isRefreshing = false
            })
          }

          await this.refreshPromise

          // After successful refresh, retry the original request
          return this.api(originalRequest)
        } catch (refreshError) {
          // If refresh failed and we're not already refreshing, redirect to login
          if (!this.isRefreshing && typeof window !== 'undefined') {
            window.location.href = '/login?reason=session_expired'
          }
          return Promise.reject(refreshError)
        }
      }
    )
  }

  private async refreshToken() {
    await this.api.post('/auth/refresh')
  }

  private async injectCookies(config?: AxiosRequestConfig): Promise<AxiosRequestConfig> {
    if (!isServer) return config || {}

    try {
      const { cookies } = await import('next/headers')
      const cookieStore = await cookies()

      // Get all cookies
      const allCookies: RequestCookie[] = cookieStore.getAll()

      // Convert cookies array to cookie string, preserving domain info
      const cookieString = allCookies
        .map((cookie: RequestCookie) => {
          return `${cookie.name}=${cookie.value}`
        })
        .join('; ')

      return {
        ...config,
        headers: {
          ...(config?.headers || {}),
          Cookie: cookieString,
        },
      }
    } catch (error) {
      console.error('ApiClient: Failed to inject cookies:', error)
      return config || {}
    }
  }

  private processSSEBuffer(buffer: string, onMessage: (data: SSEData) => void): { remaining: string; done: boolean } {
    const lines = buffer.split('\n')
    const remaining = lines.pop() || ''

    for (const line of lines) {
      const trimmedLine = line.trim()
      if (!trimmedLine) continue

      if (trimmedLine.startsWith('data: ')) {
        const dataString = trimmedLine.substring(6).trim()
        if (!dataString) continue

        if (dataString === '[DONE]') {
          return { remaining: '', done: true }
        }

        try {
          const parsed = JSON.parse(dataString)
          if (parsed && (parsed.event !== undefined || parsed.data !== undefined)) {
            onMessage(parsed)
          } else {
            onMessage({ data: parsed })
          }
        } catch (error) {
          // Non-JSON payloads are ignored except for [DONE]
          console.error('Error parsing SSE data:', error, 'Data:', dataString)
        }
      } else if (trimmedLine.startsWith('event: ')) {
        // Optional: event type lines can be processed if needed
        const eventType = trimmedLine.substring(7).trim()
        console.log('SSE Event:', eventType)
      }
    }

    return { remaining, done: false }
  }

  private async readWebStream(stream: any, onMessage: (data: SSEData) => void): Promise<void> {
    const reader = stream.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const { remaining, done: isDone } = this.processSSEBuffer(buffer, onMessage)
        buffer = remaining
        if (isDone) break
      }

      // Flush any remaining buffered data
      const { done: isDone } = this.processSSEBuffer(buffer, onMessage)
      if (isDone) return
    } catch (err: any) {
      // Swallow abort-related errors quietly
      if (err && (err.name === 'AbortError' || /aborted/i.test(String(err.message || '')))) {
        return
      }
      throw err
    } finally {
      reader.releaseLock()
    }
  }

  private async readAxiosStream(stream: any, onMessage: (data: SSEData) => void): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      let buffer = ''

      if (stream && typeof stream.on === 'function') {
        // Node.js stream
        stream.on('data', (chunk: Buffer | string) => {
          buffer += chunk.toString()
          const result = this.processSSEBuffer(buffer, onMessage)
          buffer = result.remaining
          if (result.done) {
            resolve()
            try {
              stream.destroy && stream.destroy()
            } catch {}
          }
        })

        stream.on('end', () => {
          this.processSSEBuffer(buffer, onMessage)
          resolve()
        })

        stream.on('error', (error: Error) => {
          reject(error)
        })
      } else if (stream && typeof stream.getReader === 'function') {
        // Web streams API
        this.readWebStream(stream, onMessage).then(resolve).catch(reject)
      } else if (typeof stream === 'string') {
        // Fallback
        this.processSSEBuffer(stream, onMessage)
        resolve()
      } else {
        reject(new Error('Unsupported stream type'))
      }
    })
  }

  private async streamWithFetch(
    url: string,
    data: any,
    config: AxiosRequestConfig | undefined,
    onMessage: (data: SSEData) => void
  ): Promise<void> {
    const finalConfig = await this.injectCookies(config)
    const fullUrl = new URL(url, this.api.defaults.baseURL)

    const headers: Record<string, string> = {
      Accept: 'text/event-stream',
      'Content-Type': 'application/json',
      ...((finalConfig.headers as Record<string, string>) || {}),
    }

    const fetchInit: RequestInit = {
      method: 'POST',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    }

    // Abort any previous client fetch stream before starting a new one
    if (this.currentFetchController) {
      try {
        this.currentFetchController.abort()
      } catch {}
    }

    const controller = new AbortController()
    this.currentFetchController = controller
    ;(fetchInit as ExtendedFetchInit).signal = controller.signal

    try {
      const res = await this.fetchWithAuth(fullUrl.toString(), fetchInit as ExtendedFetchInit)
      const contentType = res.headers.get('content-type') || ''

      await throwIfFetchNotOk(res, 'SSE request failed')

      if (!contentType.includes('text/event-stream')) {
        // Not a stream, read as text once
        const text = await res.text()
        this.processSSEBuffer(text, onMessage)
        return
      }

      const body = res.body as any
      if (!body) return
      await this.readWebStream(body, onMessage)
    } catch (err: any) {
      // Gracefully ignore aborts initiated by us
      if (err && (err.name === 'AbortError' || /aborted/i.test(String(err.message || '')))) {
        return
      }
      throw err
    } finally {
      if (this.currentFetchController === controller) {
        this.currentFetchController = null
      }
    }
  }

  async streamForm(
    url: string,
    formData: FormData,
    config: AxiosRequestConfig | undefined,
    onMessage: (data: SSEData) => void
  ): Promise<void> {
    if (isServer) {
      throw new Error('streamForm is only supported on the client')
    }

    const finalConfig = await this.injectCookies(config)
    const fullUrl = new URL(url, this.api.defaults.baseURL)

    const headers: Record<string, string> = {
      Accept: 'text/event-stream',
      ...((finalConfig.headers as Record<string, string>) || {}),
      // Do NOT set Content-Type; browser will set proper multipart boundary
    }

    const fetchInit: RequestInit = {
      method: 'POST',
      headers,
      body: formData,
      credentials: 'include',
    }

    let res: Response | null = null
    try {
      res = await this.fetchWithAuth(fullUrl.toString(), fetchInit as ExtendedFetchInit)
      const contentType = res.headers.get('content-type') || ''

      await throwIfFetchNotOk(res, 'SSE request failed')

      if (!contentType.includes('text/event-stream')) {
        // Not a stream, read once
        const text = await res.text()
        this.processSSEBuffer(text, onMessage)
        return
      }

      const body = res.body as any
      if (!body) return
      await this.readWebStream(body, onMessage)
    } catch (err) {
      // Propagate
      throw err
    }
  }

  private async fetchWithAuth(url: string, init?: ExtendedFetchInit): Promise<Response> {
    // Client-only guard; server never uses fetch path for axios-like requests
    if (isServer) return fetch(url, init as RequestInit)

    const requestInit: ExtendedFetchInit = {
      ...init,
      // Ensure cookies are sent on the client
      credentials: 'include',
    }

    let res = await fetch(url, requestInit)

    // Only handle 401 here; let callers deal with other statuses
    const isRefreshEndpoint = url.includes('/auth/refresh')
    if (
      res.status !== 401 ||
      requestInit._retry ||
      isRefreshEndpoint ||
      isPublicApiUrl(url)
    ) {
      return res
    }

    try {
      if (!this.refreshPromise) {
        this.isRefreshing = true
        console.log('ApiClient: Refreshing token (fetch path)')
        this.refreshPromise = this.refreshToken().finally(() => {
          this.refreshPromise = null
          this.isRefreshing = false
        })
      }

      await this.refreshPromise

      // Retry original request once after successful refresh
      const retryInit: ExtendedFetchInit = {
        ...requestInit,
        _retry: true,
        credentials: 'include',
      }
      res = await fetch(url, retryInit)
      return res
    } catch (refreshError) {
      // Align behavior with axios interceptor
      if (!this.isRefreshing && typeof window !== 'undefined') {
        window.location.href = '/login?reason=session_expired'
      }
      throw refreshError
    }
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const finalConfig = await this.injectCookies(config)
    const res = await this.api.get<T>(url, finalConfig)
    return res.data
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const finalConfig = await this.injectCookies(config)
    const res = await this.api.post<T>(url, data, finalConfig)
    return res.data
  }

  /**
   * POST expecting a plain-text or HTML body (e.g. email preview), not JSON.
   */
  async postText(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<string> {
    const finalConfig = await this.injectCookies({
      ...config,
      responseType: 'text',
    })
    const res = await this.api.post<string>(url, data, finalConfig)
    return typeof res.data === 'string' ? res.data : String(res.data ?? '')
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const finalConfig = await this.injectCookies(config)
    const res = await this.api.put<T>(url, data, finalConfig)
    return res.data
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const finalConfig = await this.injectCookies(config)
    const res = await this.api.patch<T>(url, data, finalConfig)
    return res.data
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const finalConfig = await this.injectCookies(config)
    const res = await this.api.delete<T>(url, finalConfig)
    return res.data
  }

  async stream<T = any>(
    url: string,
    input: ChatInput,
    config?: AxiosRequestConfig,
    onMessage?: (data: SSEData) => void
  ): Promise<void> {
    if (!onMessage) {
      throw new Error('onMessage is required')
    }

    if (!isServer) {
      await this.streamWithFetch(url, input, config, onMessage)
      return
    }

    // Server-side: axios returns a Node stream
    const finalConfig = await this.injectCookies(config)
    finalConfig.responseType = 'stream'
    const res = await this.api.post<T>(url, input, finalConfig)

    const contentType: string = res.headers['content-type']
    if (contentType && contentType.includes('text/event-stream')) {
      await this.readAxiosStream((res as any).data, onMessage)
      return
    }

    // Non-streaming fallback
    const text = typeof (res as any).data === 'string' ? (res as any).data : JSON.stringify((res as any).data)
    this.processSSEBuffer(text, onMessage)
  }
}

export const api = new ApiClient()

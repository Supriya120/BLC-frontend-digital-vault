import axios, { AxiosError } from 'axios'

export const API_URL = '/api'
export const BASE_URL = import.meta.env.VITE_API_BASE_URL || API_URL
export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // HTTP-only cookies carry the access/refresh tokens
  headers: { 'Content-Type': 'application/json' },
})

// Backend is always the source of truth for authorization. This interceptor
// only handles session continuity (silent refresh) — it never grants access
// the server hasn't already decided on.
let isRefreshing = false
let pendingQueue: Array<() => void> = []

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (typeof error.config & { _retry?: boolean })
    const status = error.response?.status

    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh') ||
      originalRequest?.url?.includes('/auth/register')

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true

      if (isRefreshing) {
        await new Promise<void>((resolve) => pendingQueue.push(resolve))
        return apiClient(originalRequest)
      }

      isRefreshing = true
      try {
        await apiClient.post('/auth/refresh')
        isRefreshing = false
        pendingQueue.forEach((resolve) => resolve())
        pendingQueue = []
        return apiClient(originalRequest)
      } catch (refreshError) {
        isRefreshing = false
        pendingQueue = []
        // Refresh failed — session is genuinely over. Let the AuthContext
        // listener (below) redirect to /login.
        window.dispatchEvent(new CustomEvent('auth:session-expired'))
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export function extractErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as {
      message?: unknown
      error?: unknown
      data?: { message?: unknown }
      errors?: unknown
    } | undefined
    const nestedError =
      data?.error && typeof data.error === 'object' && 'message' in data.error
        ? (data.error as { message?: unknown }).message
        : undefined
    const messages = [data?.message, data?.error, nestedError, data?.data?.message]
    const message = messages.find((value): value is string => typeof value === 'string' && value.trim().length > 0)
    const genericServerMessage = message === 'Something went wrong. Please try again.'
    if (message && !(genericServerMessage && error.response?.status && error.response.status >= 500)) return message
    if (Array.isArray(data?.errors)) {
      const firstError = data.errors.find((value) => {
        if (typeof value === 'string') return value.trim().length > 0
        return typeof value === 'object' && value !== null &&
          'message' in value && typeof value.message === 'string' && value.message.trim().length > 0
      })
      if (typeof firstError === 'string') return firstError
      if (typeof firstError === 'object' && firstError !== null && 'message' in firstError &&
        typeof firstError.message === 'string') return firstError.message
    }
    if (error.response?.status === 403) return 'You do not have permission to do that.'
    if (error.response?.status === 404) return 'That resource could not be found.'
    if (error.response && error.response.status >= 500) {
      return `The server couldn't save this entry (HTTP ${error.response.status}). Please try again later or check the backend logs.`
    }
    if (error.response) return `Request failed (${error.response.status}). Please try again.`
    if (!error.response) return 'Could not reach the server. Check your connection.'
  }
  return fallback
}

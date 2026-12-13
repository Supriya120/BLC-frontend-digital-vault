import { apiClient } from './client'
import type { User } from '@/types'

export interface LoginPayload { email: string; password: string }
export interface RegisterPayload { name: string; email: string; phone: string; password: string }

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<{ data: { user: User } }>('/auth/login', payload).then((r) => r.data.data.user),

  register: (payload: RegisterPayload) =>
    apiClient.post<{ data: { user: User } }>('/auth/register', payload).then((r) => r.data.data.user),

  logout: () => apiClient.post('/auth/logout'),

  refresh: () => apiClient.post('/auth/refresh'),

  me: () => apiClient.get<{ data: User }>('/users/me').then((r) => r.data.data),

  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string) =>
    apiClient.post('/auth/reset-password', { token, password }),
}

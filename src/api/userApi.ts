import { apiClient } from './client'
import type { PaginatedResult, User, UserActivity } from '@/types'

export const userApi = {
  getMe: () => apiClient.get<{ data: User }>('/users/me').then((r) => r.data.data),
  updateMe: (payload: Partial<Pick<User, 'name' | 'phone'>>) =>
    apiClient.put<{ data: User }>('/users/me', payload).then((r) => r.data.data),
  activity: (page = 1) =>
    apiClient.get<{ data: PaginatedResult<UserActivity> }>('/users/me/activity', { params: { page } }).then((r) => r.data.data),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.put('/users/me/password', { currentPassword, newPassword }),
}

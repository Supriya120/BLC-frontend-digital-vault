import { apiClient } from './client'
import type { Notification } from '@/types'

export const notificationApi = {
  list: () => apiClient.get<{ data: Notification[] }>('/notifications').then((r) => r.data.data),
  markRead: (id: string) => apiClient.put(`/notifications/${id}/read`),
  markAllRead: () => apiClient.put('/notifications/read-all'),
}

import { apiClient } from './client'
import type { PasswordVaultItem } from '@/types'

export const passwordVaultApi = {
  list: () => apiClient.get<{ data: PasswordVaultItem[] }>('/password-vault').then((r) => r.data.data),

  create: (payload: Omit<PasswordVaultItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) =>
    apiClient.post<{ data: PasswordVaultItem }>('/password-vault', payload).then((r) => r.data.data),

  update: (id: string, payload: Partial<Omit<PasswordVaultItem, 'id' | 'userId'>>) =>
    apiClient.put<{ data: PasswordVaultItem }>(`/password-vault/${id}`, payload).then((r) => r.data.data),

  reveal: (id: string) =>
    apiClient.get<{ data: { password: string } }>(`/password-vault/${id}/reveal`).then((r) => r.data.data.password),

  remove: (id: string) => apiClient.delete(`/password-vault/${id}`),
}

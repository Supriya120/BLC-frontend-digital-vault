import { apiClient } from './client'
import type { VaultItem, VaultCategory } from '@/types'

export interface VaultListParams {
  category?: VaultCategory
  search?: string
}

export const vaultApi = {
  list: (params?: VaultListParams) =>
    apiClient.get<{ data: VaultItem[] }>('/vault', { params }).then((r) => r.data.data),

  get: (id: string) => apiClient.get<{ data: VaultItem }>(`/vault/${id}`).then((r) => r.data.data),

  create: (formData: FormData) =>
    apiClient
      .post<{ data: VaultItem }>('/vault', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data),

  update: (id: string, payload: Partial<Pick<VaultItem, 'title' | 'description' | 'category'>>) =>
    apiClient.put<{ data: VaultItem }>(`/vault/${id}`, payload).then((r) => r.data.data),

  remove: (id: string) => apiClient.delete(`/vault/${id}`),

  download: (id: string) =>
    apiClient.get<Blob>(`/vault/${id}/download`, { responseType: 'blob' }).then((r) => r.data),

  downloadUrl: (id: string) => `${apiClient.defaults.baseURL}/vault/${id}/download`,
}

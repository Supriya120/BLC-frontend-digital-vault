import { apiClient } from './client'
import type { DeathVerification, VaultItem } from '@/types'

export const verificationApi = {
  publicUpload: (file: File, ownerEmail: string, submittedByEmail: string) => {
    const formData = new FormData()
    formData.append('certificate', file)
    formData.append('ownerEmail', ownerEmail)
    formData.append('submittedByEmail', submittedByEmail)
    return apiClient
      .post<{ data: DeathVerification }>('/death-verification/public-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data)
  },

  upload: (file: File) => {
    const formData = new FormData()
    formData.append('certificate', file)
    return apiClient
      .post<{ data: DeathVerification }>('/death-verification/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data)
  },

  status: () =>
    apiClient.get<{ data: DeathVerification | null }>('/death-verification/status').then((r) => r.data.data),

  get: (id: string) =>
    apiClient.get<{ data: DeathVerification }>(`/death-verification/${id}`).then((r) => r.data.data),

  // Nominee-side: documents made available once all three access conditions
  // are satisfied server-side. Backend re-checks the full matrix on every call.
  inheritedDocuments: (ownerUserId: string) =>
    apiClient
      .get<{ data: VaultItem[] }>(`/inheritance/${ownerUserId}/documents`)
      .then((r) => r.data.data),
}

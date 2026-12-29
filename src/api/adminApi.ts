import { apiClient } from './client'
import type { AdminStats, AuditLog, ContactMessage, DeathVerification, Nominee, PaginatedResult, User } from '@/types'

export interface AdminNomineeRow extends Nominee {
  ownerName: string
  ownerEmail: string
}

export const adminApi = {
  stats: () => apiClient.get<{ data: AdminStats }>('/admin/stats').then((r) => r.data.data),

  listUsers: (params?: { search?: string; status?: string; role?: string; page?: number }) =>
    apiClient.get<{ data: PaginatedResult<User> }>('/admin/users', { params }).then((r) => r.data.data),

  getUser: (id: string) => apiClient.get<{ data: User }>(`/admin/users/${id}`).then((r) => r.data.data),

  suspendUser: (id: string) => apiClient.post(`/admin/users/${id}/suspend`),
  activateUser: (id: string) => apiClient.post(`/admin/users/${id}/activate`),
  setUserStatus: (id: string, status: 'ACTIVE' | 'SUSPENDED' | 'DECEASED') =>
    apiClient.patch(`/admin/users/${id}/status`, { status }),
  deleteUser: (id: string) => apiClient.delete(`/admin/users/${id}`),

  listVerifications: (params?: { status?: string; page?: number }) =>
    apiClient
      .get<{ data: PaginatedResult<DeathVerification> }>('/admin/verifications', { params })
      .then((r) => r.data.data),

  getVerification: (id: string) =>
    apiClient.get<{ data: DeathVerification }>(`/admin/verifications/${id}`).then((r) => r.data.data),

  approveVerification: (id: string) =>
    apiClient.post<{ data: DeathVerification }>(`/admin/verifications/${id}/approve`).then((r) => r.data.data),

  rejectVerification: (id: string, reason: string) =>
    apiClient
      .post<{ data: DeathVerification }>(`/admin/verifications/${id}/reject`, { reason })
      .then((r) => r.data.data),

  requestManualReview: (id: string) => apiClient.post(`/admin/verifications/${id}/manual-review`),

  setVerificationStatus: (id: string, status: string) =>
    apiClient.patch<{ data: DeathVerification }>(`/admin/verifications/${id}/status`, { status }).then((r) => r.data.data),

  deleteVerification: (id: string) => apiClient.delete(`/admin/verifications/${id}`),

  auditLogs: (params?: { page?: number; action?: string }) =>
    apiClient.get<{ data: PaginatedResult<AuditLog> }>('/admin/audit-logs', { params }).then((r) => r.data.data),

  contactMessages: (page = 1) =>
    apiClient
      .get<{ data: PaginatedResult<ContactMessage> }>('/admin/contact-messages', { params: { page } })
      .then((r) => r.data.data),

  replyToContactMessage: (id: string, reply: string) =>
    apiClient.post(`/admin/contact-messages/${id}/reply`, { reply }),

  deleteContactMessage: (id: string) =>
    apiClient.delete(`/admin/contact-messages/${id}`),

  // Aggregated view of every nominee relationship, for the admin console's
  // "Nominees" overview. Backend joins each nominee to its owning account.
  listNominees: (params?: { status?: string; page?: number }) =>
    apiClient
      .get<{ data: PaginatedResult<AdminNomineeRow> }>('/admin/nominees', { params })
      .then((r) => r.data.data),

  setNomineeStatus: (id: string, status: string) =>
    apiClient.patch(`/admin/nominees/${id}/status`, { status }),

  deleteNominee: (id: string) => apiClient.delete(`/admin/nominees/${id}`),
}

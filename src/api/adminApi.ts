import { apiClient } from './client'
import type { AdminStats, AuditLog, DeathVerification, Nominee, PaginatedResult, User } from '@/types'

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

  auditLogs: (params?: { page?: number; action?: string }) =>
    apiClient.get<{ data: PaginatedResult<AuditLog> }>('/admin/audit-logs', { params }).then((r) => r.data.data),

  // Aggregated view of every nominee relationship, for the admin console's
  // "Nominees" overview. Backend joins each nominee to its owning account.
  listNominees: (params?: { status?: string; page?: number }) =>
    apiClient
      .get<{ data: PaginatedResult<AdminNomineeRow> }>('/admin/nominees', { params })
      .then((r) => r.data.data),
}

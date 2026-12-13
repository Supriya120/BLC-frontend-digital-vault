import { apiClient } from './client'
import type { Nominee, NomineeAssignment } from '@/types'

export interface NomineePayload {
  name: string
  email: string
  phone: string
  relationship: string
}

export const nomineeApi = {
  get: () => apiClient.get<{ data: Nominee | null }>('/nominee').then((r) => r.data.data),

  create: (payload: NomineePayload) =>
    apiClient.post<{ data: Nominee }>('/nominee', payload).then((r) => r.data.data),

  change: (payload: NomineePayload) =>
    apiClient.put<{ data: Nominee }>('/nominee', payload).then((r) => r.data.data),

  remove: () => apiClient.delete('/nominee'),

  // Gap-closer endpoint added during frontend integration: lets a logged-in
  // NOMINEE discover which owner they're assigned to and their current
  // access status, without needing the owner's userId up front.
  myAssignment: () =>
    apiClient.get<{ data: NomineeAssignment }>('/nominee/my-assignment').then((r) => r.data.data),
}

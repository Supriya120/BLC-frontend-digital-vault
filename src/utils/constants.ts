import type { VaultCategory } from '@/types'

export const CATEGORY_LABELS: Record<VaultCategory, string> = {
  PERSONAL_DOCUMENTS: 'Personal Documents',
  FINANCIAL: 'Financial',
  INSURANCE: 'Insurance',
  PROPERTY: 'Property',
  CERTIFICATES: 'Certificates',
  PASSWORDS: 'Passwords',
  IMPORTANT_NOTES: 'Important Notes',
  OTHER: 'Other',
}

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as VaultCategory[]

export const RELATIONSHIPS = [
  'Spouse', 'Child', 'Parent', 'Sibling', 'Daughter', 'Son', 'Other Family', 'Friend', 'Legal Representative', 'Other',
]

export const ACCEPTED_CERTIFICATE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
export const MAX_CERTIFICATE_SIZE_MB = 10

export const VERIFICATION_STEPS = [
  'Certificate Uploaded',
  'Document Validated',
  'OCR Completed',
  'Identity Matched',
  'Admin Review',
  'Verified',
  'Nominee Activated',
  'Notification Sent',
] as const

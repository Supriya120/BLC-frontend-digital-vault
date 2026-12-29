export type Role = 'ADMIN' | 'USER' | 'NOMINEE'

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION' | 'DECEASED'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: Role
  status: UserStatus
  isDeceased: boolean
  deathVerifiedAt?: string | null
  createdAt: string
  updatedAt: string
}

export type NomineeStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE'

export interface Nominee {
  id: string
  userId: string
  nomineeUserId?: string | null
  name: string
  email: string
  phone: string
  relationship: string
  status: NomineeStatus
  invitedAt?: string | null
  activatedAt?: string | null
  createdAt: string
  updatedAt: string
}

export type VaultCategory =
  | 'PERSONAL_DOCUMENTS'
  | 'FINANCIAL'
  | 'INSURANCE'
  | 'PROPERTY'
  | 'CERTIFICATES'
  | 'PASSWORDS'
  | 'IMPORTANT_NOTES'
  | 'OTHER'

export interface VaultItem {
  id: string
  userId: string
  title: string
  description?: string
  category: VaultCategory
  fileUrl?: string
  fileName?: string
  fileSize?: number
  mimeType?: string
  createdAt: string
  updatedAt: string
}

export interface PasswordVaultItem {
  id: string
  userId: string
  title: string
  username: string
  password?: string
  website?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export type VerificationStatus = 'PENDING' | 'PROCESSING' | 'VERIFIED' | 'REJECTED' | 'MANUAL_REVIEW'

export interface OcrExtractedData {
  fullName?: string
  dateOfBirth?: string
  dateOfDeath?: string
  certificateNumber?: string
  issuingAuthority?: string
  confidence?: number
}

export interface DeathVerification {
  id: string
  userId: string
  submittedById?: string | null
  submittedByEmail?: string | null
  ownerName?: string | null
  ownerEmail?: string | null
  fileUrl: string
  fileName: string
  status: VerificationStatus
  ocrData?: OcrExtractedData | null
  confidenceScore?: number | null
  rejectionReason?: string | null
  reviewedBy?: string | null
  reviewedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  channel: 'EMAIL' | 'SMS' | 'IN_APP'
  read: boolean
  createdAt: string
}

export interface AuditLog {
  id: string
  userId?: string | null
  actorId: string
  actorName?: string
  actorRole?: Role
  action: string
  entity: string
  entityId?: string
  ipAddress?: string
  userAgent?: string
  createdAt: string
}

export interface UserActivity {
  id: string
  action: AuditLog['action']
  entity: string
  entityId?: string | null
  createdAt: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  message: string
  reply?: string | null
  repliedAt?: string | null
  createdAt: string
}

export interface ApiErrorShape {
  success: false
  message: string
  code?: string
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface AdminStats {
  totalUsers: number
  activeUsers: number
  deceasedUsers: number
  nominees: number
  pendingVerifications: number
  verifiedCertificates: number
  rejectedCertificates: number
}

export interface NomineeAssignment {
  nominee: Nominee
  ownerUser: Pick<User, 'id' | 'name' | 'email' | 'isDeceased'>
  verification?: DeathVerification | null
  accessGranted: boolean
}

import clsx from 'clsx'

type Status =
  | 'ACTIVE' | 'PENDING' | 'INACTIVE' | 'VERIFIED' | 'REJECTED' | 'MANUAL_REVIEW'
  | 'PROCESSING' | 'DECEASED' | 'SUSPENDED' | 'PENDING_VERIFICATION'

const STYLES: Record<string, string> = {
  ACTIVE: 'bg-verified/10 text-verified border-verified/25',
  VERIFIED: 'bg-verified/10 text-verified border-verified/25',
  PENDING: 'bg-pending/10 text-pending border-pending/25',
  PENDING_VERIFICATION: 'bg-pending/10 text-pending border-pending/25',
  PROCESSING: 'bg-vault/10 text-vault border-vault/25',
  MANUAL_REVIEW: 'bg-pending/10 text-pending border-pending/25',
  REJECTED: 'bg-rejected/10 text-rejected border-rejected/25',
  SUSPENDED: 'bg-rejected/10 text-rejected border-rejected/25',
  INACTIVE: 'bg-ink/5 text-ink/50 border-ink/15',
  DECEASED: 'bg-ink/5 text-ink/60 border-ink/20',
}

const LABELS: Record<string, string> = {
  PENDING_VERIFICATION: 'Pending verification',
  MANUAL_REVIEW: 'Manual review',
}

export function StatusBadge({ status }: { status: Status | string }) {
  const label = LABELS[status] ?? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ')
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-sm border',
        STYLES[status] ?? 'bg-ink/5 text-ink/60 border-ink/15'
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}

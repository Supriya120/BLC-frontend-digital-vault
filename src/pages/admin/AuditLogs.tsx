import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ScrollText } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonRows } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { Table, type Column } from '@/components/common/Table'
import { adminApi } from '@/api/adminApi'
import { actionLabel, formatDateTime } from '@/utils/format'
import type { AuditLog } from '@/types'

const ACTIONS = [
  'LOGIN', 'LOGOUT', 'DOCUMENT_UPLOAD', 'DOCUMENT_VIEW', 'DOCUMENT_DELETE',
  'PASSWORD_CREATED', 'PASSWORD_VIEWED', 'NOMINEE_ADDED', 'NOMINEE_CHANGED',
  'DEATH_CERTIFICATE_UPLOADED', 'VERIFICATION_APPROVED', 'VERIFICATION_REJECTED',
  'NOMINEE_ACTIVATED', 'NOTIFICATION_SENT',
]

export default function AdminAuditLogs() {
  const [action, setAction] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-audit-logs', action],
    queryFn: () => adminApi.auditLogs({ action: action || undefined }),
  })

  const columns: Column<AuditLog>[] = [
    { header: 'Actor', render: (r) => r.actorName ?? r.actorId },
    { header: 'Action', render: (r) => <span className="font-medium">{actionLabel(r.action)}</span> },
    { header: 'Entity', render: (r) => `${r.entity}${r.entityId ? ` · ${r.entityId.slice(0, 8)}` : ''}` },
    { header: 'IP Address', render: (r) => r.ipAddress ?? '—', className: 'text-ink/50 font-mono text-xs' },
    { header: 'When', render: (r) => formatDateTime(r.createdAt), className: 'text-ink/50' },
  ]

  return (
    <div>
      <PageHeader title="Audit Logs" description="Every sensitive action taken across the platform." />
      <div className="flex flex-wrap gap-3 mb-5">
        <select className="input-field w-auto" value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">All actions</option>
          {ACTIONS.map((a) => <option key={a} value={a}>{actionLabel(a)}</option>)}
        </select>
      </div>
      {isLoading && <SkeletonRows rows={6} />}
      {!isLoading && (data?.items ?? []).length === 0 && (
        <EmptyState icon={ScrollText} title="No audit entries found" description="Try a different filter." />
      )}
      {!isLoading && (data?.items ?? []).length > 0 && <Table columns={columns} rows={data!.items} />}
    </div>
  )
}

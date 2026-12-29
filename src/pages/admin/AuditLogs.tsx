import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ScrollText, Search } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonRows } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { Table, type Column } from '@/components/common/Table'
import { adminApi } from '@/api/adminApi'
import { actionLabel, formatDateTime } from '@/utils/format'
import { useAuth } from '@/context/AuthContext'
import type { AuditLog } from '@/types'

const ACTIONS = [
  'LOGIN', 'LOGOUT', 'DOCUMENT_UPLOAD', 'DOCUMENT_VIEW', 'DOCUMENT_DELETE',
  'PASSWORD_CREATED', 'PASSWORD_VIEWED', 'NOMINEE_ADDED', 'NOMINEE_CHANGED',
  'DEATH_CERTIFICATE_UPLOADED', 'VERIFICATION_APPROVED', 'VERIFICATION_REJECTED',
  'NOMINEE_ACTIVATED', 'NOTIFICATION_SENT',
]

export default function AdminAuditLogs() {
  const [action, setAction] = useState('')
  const [search, setSearch] = useState('')
  const { user } = useAuth()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-audit-logs', action],
    queryFn: () => adminApi.auditLogs({ action: action || undefined }),
  })

  const auditActorRole = (log: AuditLog) => {
    if (log.actorRole) return log.actorRole
    const isCurrentActor =
      log.actorId === user?.id ||
      (!!log.actorName && !!user?.name && log.actorName.toLowerCase() === user.name.toLowerCase())
    return isCurrentActor ? user?.role : undefined
  }

  const activityEntity = (log: AuditLog) => {
    if (log.action === 'LOGIN' || log.action === 'LOGOUT') {
      const role = auditActorRole(log)
      if (role) return role.charAt(0) + role.slice(1).toLowerCase()
    }
    return `${log.entity}${log.entityId ? ` · ${log.entityId.slice(0, 8)}` : ''}`
  }

  const columns: Column<AuditLog>[] = [
    { header: 'Actor', render: (r) => r.actorName ?? r.actorId },
    { header: 'Action', render: (r) => <span className="font-medium">{actionLabel(r.action)}</span> },
    { header: 'Entity', render: (r) => activityEntity(r) },
    { header: 'IP Address', render: (r) => r.ipAddress ?? '—', className: 'text-ink/50 font-mono text-xs' },
    { header: 'When', render: (r) => formatDateTime(r.createdAt), className: 'text-ink/50' },
  ]

  const query = search.trim().toLowerCase()
  const filteredItems = (data?.items ?? []).filter((log) => {
    if (!query) return true
    return [
      log.actorName,
      log.actorId,
      actionLabel(log.action),
      log.action,
      activityEntity(log),
      log.entity,
      log.entityId,
      log.ipAddress,
      formatDateTime(log.createdAt),
    ].some((value) => value?.toString().toLowerCase().includes(query))
  })

  return (
    <div>
      <PageHeader title="Audit Logs" description="Every sensitive action taken across the platform." />
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
          <input
            className="input-field pl-9"
            placeholder="Search audit logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input-field w-auto" value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">All actions</option>
          {ACTIONS.map((a) => <option key={a} value={a}>{actionLabel(a)}</option>)}
        </select>
      </div>
      {isLoading && <SkeletonRows rows={6} />}
      {!isLoading && filteredItems.length === 0 && (
        <EmptyState icon={ScrollText} title="No audit entries found" description="Try a different filter." />
      )}
      {!isLoading && filteredItems.length > 0 && <Table columns={columns} rows={filteredItems} />}
    </div>
  )
}

import { useQuery } from '@tanstack/react-query'
import { Users, UserCheck, ShieldOff, FileCheck2, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { StatCard } from '@/components/dashboard/StatCard'
import { SkeletonRows } from '@/components/common/Skeleton'
import { Table, type Column } from '@/components/common/Table'
import { adminApi } from '@/api/adminApi'
import { actionLabel, formatDateTime } from '@/utils/format'
import { useAuth } from '@/context/AuthContext'
import type { AuditLog } from '@/types'

export default function AdminDashboard() {
  const { user } = useAuth()
  const { data: stats, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: () => adminApi.stats() })
  const { data: recentLogs } = useQuery({ queryKey: ['admin-audit-recent'], queryFn: () => adminApi.auditLogs({ page: 1 }) })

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
    return log.entity
  }

  const columns: Column<AuditLog>[] = [
    { header: 'Actor', render: (r) => r.actorName ?? r.actorId },
    { header: 'Action', render: (r) => <span className="font-medium">{actionLabel(r.action)}</span> },
    { header: 'Entity', render: (r) => activityEntity(r) },
    { header: 'When', render: (r) => formatDateTime(r.createdAt), className: 'text-ink/50' },
  ]

  if (isLoading) return <SkeletonRows rows={4} />

  return (
    <div>
      <PageHeader title="Admin Dashboard" description="Platform-wide status across users, nominees, and verifications." />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers ?? 0} />
        <StatCard icon={UserCheck} label="Active Users" value={stats?.activeUsers ?? 0} />
        <StatCard icon={ShieldOff} label="Deceased Users" value={stats?.deceasedUsers ?? 0} />
        <StatCard icon={Users} label="Nominees" value={stats?.nominees ?? 0} />
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard icon={Clock} label="Pending Verifications" value={stats?.pendingVerifications ?? 0} />
        <StatCard icon={CheckCircle2} label="Verified Certificates" value={stats?.verifiedCertificates ?? 0} />
        <StatCard icon={XCircle} label="Rejected Certificates" value={stats?.rejectedCertificates ?? 0} />
      </div>

      <Card>
        <CardHeader title="Recent activity" description="Most recent sensitive actions across the platform" action={<FileCheck2 size={16} className="text-vault/50" />} />
        {(recentLogs?.items ?? []).length === 0 ? (
          <p className="text-sm text-ink/45 py-6 text-center">No recent activity.</p>
        ) : (
          <Table columns={columns} rows={(recentLogs?.items ?? []).slice(0, 8)} />
        )}
      </Card>
    </div>
  )
}

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { UserCog } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonRows } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Table, type Column } from '@/components/common/Table'
import { adminApi, type AdminNomineeRow } from '@/api/adminApi'
import { formatDate } from '@/utils/format'

export default function AdminNominees() {
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-nominees', status],
    queryFn: () => adminApi.listNominees({ status: status || undefined }),
  })

  const columns: Column<AdminNomineeRow>[] = [
    { header: 'Nominee', render: (n) => <span className="font-medium text-ink">{n.name}</span> },
    { header: 'Relationship', render: (n) => n.relationship },
    { header: 'Owner account', render: (n) => <div><p className="text-ink">{n.ownerName}</p><p className="text-xs text-ink/45">{n.ownerEmail}</p></div> },
    { header: 'Status', render: (n) => <StatusBadge status={n.status} /> },
    { header: 'Invited', render: (n) => formatDate(n.invitedAt), className: 'text-ink/50' },
  ]

  return (
    <div>
      <PageHeader title="Nominees" description="Every nominee relationship across the platform." />
      <div className="flex flex-wrap gap-3 mb-5">
        <select className="input-field w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>
      {isLoading && <SkeletonRows rows={5} />}
      {!isLoading && (data?.items ?? []).length === 0 && (
        <EmptyState icon={UserCog} title="No nominees found" description="Nominee relationships will appear here as users designate them." />
      )}
      {!isLoading && (data?.items ?? []).length > 0 && <Table columns={columns} rows={data!.items} />}
    </div>
  )
}

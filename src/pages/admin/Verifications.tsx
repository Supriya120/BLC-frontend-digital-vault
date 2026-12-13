import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { FileCheck2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonRows } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Table, type Column } from '@/components/common/Table'
import { adminApi } from '@/api/adminApi'
import { formatDateTime } from '@/utils/format'
import type { DeathVerification } from '@/types'

export default function AdminVerifications() {
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-verifications', status],
    queryFn: () => adminApi.listVerifications({ status: status || undefined }),
  })

  const columns: Column<DeathVerification>[] = [
    { header: 'Submission', render: (v) => <Link to={`/admin/verifications/${v.id}`} className="font-medium text-ink hover:text-vault">{v.fileName}</Link> },
    { header: 'User ID', render: (v) => <span className="text-ink/60 font-mono text-xs">{v.userId}</span> },
    { header: 'Confidence', render: (v) => v.confidenceScore != null ? `${Math.round(v.confidenceScore * 100)}%` : '—' },
    { header: 'Status', render: (v) => <StatusBadge status={v.status} /> },
    { header: 'Submitted', render: (v) => formatDateTime(v.createdAt), className: 'text-ink/50' },
  ]

  return (
    <div>
      <PageHeader title="Death Certificate Verification" description="Review OCR results and approve or reject submissions." />

      <div className="flex flex-wrap gap-3 mb-5">
        <select className="input-field w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="MANUAL_REVIEW">Manual review</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {isLoading && <SkeletonRows rows={5} />}
      {!isLoading && (data?.items ?? []).length === 0 && (
        <EmptyState icon={FileCheck2} title="No submissions found" description="Certificate submissions will appear here for review." />
      )}
      {!isLoading && (data?.items ?? []).length > 0 && <Table columns={columns} rows={data!.items} />}
    </div>
  )
}

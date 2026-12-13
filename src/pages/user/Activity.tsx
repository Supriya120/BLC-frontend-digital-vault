import { useQuery } from '@tanstack/react-query'
import { Activity as ActivityIcon } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { SkeletonRows } from '@/components/common/Skeleton'
import { Table, type Column } from '@/components/common/Table'
import { userApi } from '@/api/userApi'
import { extractErrorMessage } from '@/api/client'
import { formatDateTime, actionLabel } from '@/utils/format'
import type { UserActivity } from '@/types'

export default function Activity() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ['my-activity'], queryFn: () => userApi.activity() })
  const logs = data?.items ?? []

  const columns: Column<UserActivity>[] = [
    { header: 'Action', render: (r) => <span className="font-medium">{actionLabel(r.action)}</span> },
    { header: 'Entity', render: (r) => r.entity },
    { header: 'When', render: (r) => formatDateTime(r.createdAt), className: 'text-ink/50' },
  ]

  return (
    <div>
      <PageHeader title="Activity" description="A record of sensitive actions taken on your account." />
      {isLoading && <SkeletonRows rows={4} />}
      {isError && (
        <p className="register-card p-4 text-sm text-rejected" role="alert">
          Could not load activity: {extractErrorMessage(error)}
        </p>
      )}
      {!isLoading && !isError && logs.length === 0 && (
        <EmptyState icon={ActivityIcon} title="No activity yet" description="Actions like uploads, logins, and nominee changes will show up here." />
      )}
      {!isLoading && !isError && logs.length > 0 && <Table columns={columns} rows={logs} />}
    </div>
  )
}

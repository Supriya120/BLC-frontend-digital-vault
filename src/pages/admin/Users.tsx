import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonRows } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Table, type Column } from '@/components/common/Table'
import { adminApi } from '@/api/adminApi'
import { formatDate } from '@/utils/format'
import { Users as UsersIcon } from 'lucide-react'
import type { User } from '@/types'

export default function AdminUsers() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search, role, status],
    queryFn: () => adminApi.listUsers({ search: search || undefined, role: role || undefined, status: status || undefined }),
  })

  const columns: Column<User>[] = [
    {
      header: 'Name',
      render: (u) => (
        <Link to={`/admin/users/${u.id}`} className="font-medium text-ink hover:text-vault">{u.name}</Link>
      ),
    },
    { header: 'Email', render: (u) => u.email, className: 'text-ink/60' },
    { header: 'Role', render: (u) => u.role },
    { header: 'Status', render: (u) => <StatusBadge status={u.status} /> },
    { header: 'Joined', render: (u) => formatDate(u.createdAt), className: 'text-ink/50' },
  ]

  return (
    <div>
      <PageHeader title="User Management" description="Search, filter, and review platform users." />

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
          <input className="input-field pl-9" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input-field w-auto" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="USER">USER</option>
          <option value="NOMINEE">NOMINEE</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <select className="input-field w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="PENDING_VERIFICATION">Pending verification</option>
          <option value="DECEASED">Deceased</option>
        </select>
      </div>

      {isLoading && <SkeletonRows rows={5} />}
      {!isLoading && (data?.items ?? []).length === 0 && (
        <EmptyState icon={UsersIcon} title="No users found" description="Try adjusting your search or filters." />
      )}
      {!isLoading && (data?.items ?? []).length > 0 && <Table columns={columns} rows={data!.items} />}
    </div>
  )
}

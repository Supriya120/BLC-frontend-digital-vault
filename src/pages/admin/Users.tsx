import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Search, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonRows } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Table, type Column } from '@/components/common/Table'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { adminApi } from '@/api/adminApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { formatDate } from '@/utils/format'
import { Users as UsersIcon } from 'lucide-react'
import type { User } from '@/types'

export default function AdminUsers() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)
  const qc = useQueryClient()
  const { showToast } = useToast()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search, status],
    queryFn: () => adminApi.listUsers({ search: search || undefined, role: 'USER', status: status || undefined }),
  })

  const suspendMutation = useMutation({
    mutationFn: (id: string) => adminApi.suspendUser(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      showToast('User deactivated.', 'success')
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
  })

  const activateMutation = useMutation({
    mutationFn: (id: string) => adminApi.activateUser(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      showToast('User activated.', 'success')
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
  })

  const deceasedMutation = useMutation({
    mutationFn: (id: string) => adminApi.setUserStatus(id, 'DECEASED'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      showToast('User status restored to deceased.', 'success')
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      showToast('User deleted.', 'success')
      setDeleteTarget(null)
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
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
    {
      header: 'Actions',
      render: (u) => (
        <div className="flex items-center gap-2">
          {(u.status === 'ACTIVE' || u.status === 'DECEASED') && (
            <button
              className="btn-secondary !py-1.5 text-xs"
              disabled={suspendMutation.isPending}
              onClick={() => suspendMutation.mutate(u.id)}
            >
              {u.status === 'DECEASED' ? 'Deactivate' : 'Suspend'}
            </button>
          )}
          {u.status === 'SUSPENDED' && !u.isDeceased && (
            <button
              className="btn-primary !py-1.5 text-xs"
              disabled={activateMutation.isPending}
              onClick={() => activateMutation.mutate(u.id)}
            >
              Activate
            </button>
          )}
          {u.status === 'SUSPENDED' && u.isDeceased && (
            <button
              className="btn-secondary !py-1.5 text-xs"
              disabled={deceasedMutation.isPending}
              onClick={() => deceasedMutation.mutate(u.id)}
            >
              Deceased
            </button>
          )}
          <button className="btn-danger !py-1.5 text-xs" onClick={() => setDeleteTarget(u)}>
            <Trash2 size={13} /> Delete
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="User Management" description="Search, filter, and review platform users." />

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
          <input className="input-field pl-9" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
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
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete user"
        description={`This permanently deletes ${deleteTarget?.name ?? 'this user'} and associated account data.`}
        confirmLabel="Delete"
        isSubmitting={deleteMutation.isPending}
        danger
      />
    </div>
  )
}

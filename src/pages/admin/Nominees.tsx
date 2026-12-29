import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Trash2, UserCog } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonRows } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Table, type Column } from '@/components/common/Table'
import { adminApi, type AdminNomineeRow } from '@/api/adminApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { formatDate } from '@/utils/format'

export default function AdminNominees() {
  const [status, setStatus] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<AdminNomineeRow | null>(null)
  const qc = useQueryClient()
  const { showToast } = useToast()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-nominees', status],
    queryFn: () => adminApi.listNominees({ status: status || undefined }),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status: nextStatus }: { id: string; status: string }) =>
      adminApi.setNomineeStatus(id, nextStatus),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-nominees'] })
      showToast('Nominee status updated.', 'success')
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteNominee(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-nominees'] })
      showToast('Nominee deleted.', 'success')
      setDeleteTarget(null)
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
  })

  const columns: Column<AdminNomineeRow>[] = [
    { header: 'Nominee', render: (n) => <span className="font-medium text-ink">{n.name}</span> },
    { header: 'Relationship', render: (n) => n.relationship },
    { header: 'Owner account', render: (n) => <div><p className="text-ink">{n.ownerName}</p><p className="text-xs text-ink/45">{n.ownerEmail}</p></div> },
    {
      header: 'Status',
      render: (n) => (
        <select
          className="input-field w-auto py-1.5 text-xs"
          value={n.status}
          disabled={statusMutation.isPending}
          onChange={(event) => statusMutation.mutate({ id: n.id, status: event.target.value })}
          aria-label={`Status for ${n.name}`}
        >
          <option value="PENDING">Pending</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      ),
    },
    { header: 'Invited', render: (n) => formatDate(n.invitedAt), className: 'text-ink/50' },
    {
      header: 'Actions',
      render: (n) => (
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-xs text-danger hover:text-danger/80 disabled:opacity-50"
          disabled={deleteMutation.isPending}
          onClick={() => setDeleteTarget(n)}
        >
          <Trash2 size={14} />
          Delete
        </button>
      ),
    },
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
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete nominee"
        description={`This permanently deletes the nominee relationship for "${deleteTarget?.name ?? 'this nominee'}".`}
        confirmLabel="Delete"
        isSubmitting={deleteMutation.isPending}
        danger
      />
    </div>
  )
}

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Eye, Search, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonRows } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Table, type Column } from '@/components/common/Table'
import { Modal } from '@/components/common/Modal'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { adminApi } from '@/api/adminApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { formatDateTime } from '@/utils/format'
import type { DeathVerification } from '@/types'

export default function AdminVerifications() {
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [viewing, setViewing] = useState<DeathVerification | null>(null)
  const [deleting, setDeleting] = useState<DeathVerification | null>(null)
  const [approving, setApproving] = useState<DeathVerification | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-verifications', status],
    queryFn: () => adminApi.listVerifications({ status: status || undefined }),
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-verifications'] })
  }

  const statusMutation = useMutation({
    mutationFn: ({ id, status: nextStatus }: { id: string; status: string }) =>
      adminApi.setVerificationStatus(id, nextStatus),
    onSuccess: () => {
      invalidate()
      showToast('Certificate status updated.', 'success')
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteVerification(id),
    onSuccess: () => {
      invalidate()
      setDeleting(null)
      showToast('Certificate deleted.', 'success')
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
  })

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminApi.approveVerification(id),
    onSuccess: () => {
      invalidate()
      setApproving(null)
      showToast('Certificate approved. Nominee account activated and credentials emailed.', 'success')
    },
    onError: (error) => showToast(extractErrorMessage(error), 'error'),
  })

  const columns: Column<DeathVerification>[] = [
    { header: 'Submission', render: (v) => <span className="font-medium text-ink">{v.fileName}</span> },
    {
      header: 'Owner',
      render: (v) => (
        <div>
          <p className="text-ink">{v.ownerName || '—'}</p>
          <p className="text-xs text-ink/45 break-all">{v.ownerEmail || '—'}</p>
        </div>
      ),
    },
    {
      header: 'Submitted by',
      render: (v) => <span className="text-xs text-ink/60 break-all">{v.submittedByEmail || '—'}</span>,
    },
    { header: 'Confidence', render: (v) => v.confidenceScore != null ? `${Math.round(v.confidenceScore * 100)}%` : '—' },
    {
      header: 'Status',
      render: (v) => (
        <select
          className="input-field !py-1.5 !px-2 min-w-36"
          value={v.status}
          disabled={statusMutation.isPending}
          onChange={(event) => statusMutation.mutate({ id: v.id, status: event.target.value })}
        >
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="MANUAL_REVIEW">Manual review</option>
          <option value="REJECTED">Rejected</option>
          {v.status === 'VERIFIED' && <option value="VERIFIED">Verified</option>}
        </select>
      ),
    },
    { header: 'Submitted', render: (v) => formatDateTime(v.createdAt), className: 'text-ink/50' },
    {
      header: 'Actions',
      render: (v) => (
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary !py-1.5 text-xs" onClick={() => setViewing(v)}>
            <Eye size={14} /> View
          </button>
          {v.status !== 'VERIFIED' && v.status !== 'REJECTED' && (
            <button className="btn-primary !py-1.5 text-xs" onClick={() => setApproving(v)}>
              Approve & email
            </button>
          )}
          <button
            className="btn-danger !py-1.5 text-xs"
            onClick={() => setDeleting(v)}
            aria-label={`Delete ${v.fileName}`}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      ),
    },
  ]

  const query = search.trim().toLowerCase()
  const filteredItems = (data?.items ?? []).filter((v) => {
    if (!query) return true
    return [v.fileName, v.ownerName, v.ownerEmail, v.submittedByEmail, v.userId, v.status]
      .some((value) => value?.toString().toLowerCase().includes(query))
  })

  return (
    <div>
      <PageHeader
        title="Death Certificate Verification"
        description="View certificates, change review status, delete submissions, or approve and activate the nominee."
      />

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
          <input
            className="input-field pl-9"
            placeholder="Search submissions, owner, or submitter..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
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
      {!isLoading && filteredItems.length === 0 && (
        <EmptyState icon={Eye} title="No submissions found" description="Certificate submissions will appear here for review." />
      )}
      {!isLoading && filteredItems.length > 0 && <Table columns={columns} rows={filteredItems} />}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.fileName ?? 'Certificate'} maxWidth="max-w-4xl">
        {viewing?.fileUrl ? (
          <iframe
            title="Death certificate"
            src={viewing.fileUrl}
            className="w-full h-[70vh] border border-ink/10 rounded-sm bg-white"
          />
        ) : (
          <p className="text-sm text-ink/55">Certificate file URL is unavailable.</p>
        )}
        {viewing?.fileUrl && (
          <a href={viewing.fileUrl} target="_blank" rel="noreferrer" className="btn-secondary mt-4 inline-flex">
            Open certificate in new tab
          </a>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        title="Delete certificate"
        description="This permanently deletes the certificate submission and stored file."
        confirmLabel="Delete"
        danger
        isSubmitting={deleteMutation.isPending}
      />

      <ConfirmDialog
        open={!!approving}
        onClose={() => setApproving(null)}
        onConfirm={() => approving && approveMutation.mutate(approving.id)}
        title="Approve certificate"
        description="This marks the owner deceased, activates the nominee, creates/reuses the nominee account, and sends login credentials by email."
        confirmLabel="Approve & email nominee"
        isSubmitting={approveMutation.isPending}
      />
    </div>
  )
}

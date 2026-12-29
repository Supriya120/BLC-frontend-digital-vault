import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle2, XCircle, Eye, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { SkeletonRows } from '@/components/common/Skeleton'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Modal } from '@/components/common/Modal'
import { adminApi } from '@/api/adminApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { formatDateTime } from '@/utils/format'

export default function AdminVerificationDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const qc = useQueryClient()
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data: verification, isLoading } = useQuery({
    queryKey: ['admin-verification', id],
    queryFn: () => adminApi.getVerification(id!),
    enabled: !!id,
  })

  const { data: owner } = useQuery({
    queryKey: ['admin-user', verification?.userId],
    queryFn: () => adminApi.getUser(verification!.userId),
    enabled: !!verification?.userId,
  })

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-verification', id] })

  const approveMutation = useMutation({
    mutationFn: () => adminApi.approveVerification(id!),
    onSuccess: () => {
      invalidate()
      showToast('Verification approved. User marked deceased and nominee activated.', 'success')
      setApproveOpen(false)
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const rejectMutation = useMutation({
    mutationFn: () => adminApi.rejectVerification(id!, rejectReason),
    onSuccess: () => { invalidate(); showToast('Verification rejected.', 'success'); setRejectOpen(false); setRejectReason('') },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const manualReviewMutation = useMutation({
    mutationFn: () => adminApi.requestManualReview(id!),
    onSuccess: () => { invalidate(); showToast('Flagged for manual review.', 'info') },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const statusMutation = useMutation({
    mutationFn: (status: string) => adminApi.setVerificationStatus(id!, status),
    onSuccess: () => {
      invalidate()
      showToast('Verification status updated.', 'success')
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteVerification(id!),
    onSuccess: () => {
      showToast('Certificate submission deleted.', 'success')
      navigate('/admin/verifications')
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  if (isLoading) return <SkeletonRows rows={4} />
  if (!verification) return <p className="text-sm text-ink/55">Submission not found.</p>

  const normalizeName = (value?: string) =>
    (value ?? '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
  const nameMatches = !!owner && normalizeName(verification.ocrData?.fullName) === normalizeName(owner.name)
  const canDecide = verification.status === 'PENDING' || verification.status === 'PROCESSING' || verification.status === 'MANUAL_REVIEW'
  const canApprove = canDecide && nameMatches

  return (
    <div>
      <Link to="/admin/verifications" className="inline-flex items-center gap-1.5 text-sm text-ink/55 hover:text-ink mb-4">
        <ArrowLeft size={14} /> Back to verifications
      </Link>
      <PageHeader
        title="Certificate Review"
        description={verification.fileName}
        action={<StatusBadge status={verification.status} />}
      />

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="OCR extracted information" description={verification.confidenceScore != null ? `Confidence score: ${Math.round(verification.confidenceScore * 100)}%` : undefined} />
          {verification.ocrData ? (
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <Field label="Full name" value={verification.ocrData.fullName} />
              <Field label="Date of Birth" value={verification.ocrData.dateOfBirth} />
              <Field label="Date of Death" value={verification.ocrData.dateOfDeath} />
              <Field label="Certificate Number" value={verification.ocrData.certificateNumber} />
              <Field label="Issuing Authority" value={verification.ocrData.issuingAuthority} />
            </div>
          ) : (
            <p className="text-sm text-ink/45">OCR has not yet extracted information for this submission.</p>
          )}

          {owner && (
            <div className={`mt-4 rounded-sm border px-3.5 py-3 text-sm ${nameMatches ? 'border-verified/20 bg-verified/8 text-verified' : 'border-rejected/20 bg-rejected/8 text-rejected'}`}>
              <p className="font-medium">{nameMatches ? 'Certificate name matches account owner' : 'Certificate name does not match account owner'}</p>
              <p className="mt-1 text-xs opacity-80">Account owner: {owner.name}</p>
            </div>
          )}

          <a
            href={verification.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary mt-5 !py-2 text-xs"
          >
            <Eye size={14} /> View original certificate
          </a>
        </Card>

        <Card>
          <CardHeader title="Decision" description="Approving is atomic: it marks the user deceased, activates the nominee, and logs the action together." />
          <div className="mb-4">
            <label className="field-label">Submission status</label>
            <select
              className="input-field"
              value={verification.status}
              disabled={statusMutation.isPending}
              onChange={(e) => statusMutation.mutate(e.target.value)}
            >
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="MANUAL_REVIEW">Manual review</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          {verification.rejectionReason && (
            <div className="bg-rejected/8 border border-rejected/20 rounded-sm px-3.5 py-2.5 text-sm text-rejected mb-4">
              Previously rejected: {verification.rejectionReason}
            </div>
          )}
          {verification.reviewedAt && (
            <p className="text-xs text-ink/45 mb-4">Reviewed {formatDateTime(verification.reviewedAt)}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => setApproveOpen(true)} disabled={!canApprove}>
              <CheckCircle2 size={16} /> Approve
            </button>
            <button className="btn-danger" onClick={() => setRejectOpen(true)} disabled={!canDecide}>
              <XCircle size={16} /> Reject
            </button>
            {verification.status !== 'MANUAL_REVIEW' && (
              <button className="btn-secondary" onClick={() => manualReviewMutation.mutate()} disabled={!canDecide || manualReviewMutation.isPending}>
                Request manual review
              </button>
            )}
            <button className="btn-danger" onClick={() => setDeleteOpen(true)}>
              <Trash2 size={16} /> Delete certificate
            </button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        onConfirm={() => approveMutation.mutate()}
        title="Approve verification"
        description="This will mark the account owner as deceased, activate their nominee's access, and send email and SMS notifications. This cannot be undone."
        confirmLabel="Approve"
        isSubmitting={approveMutation.isPending}
      />

      <Modal open={rejectOpen} onClose={() => setRejectOpen(false)} title="Reject verification">
        <form onSubmit={(e) => { e.preventDefault(); rejectMutation.mutate() }} className="space-y-4">
          <div>
            <label className="field-label">Reason</label>
            <textarea className="input-field" rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} required />
          </div>
          <button className="btn-danger w-full" disabled={rejectMutation.isPending}>
            {rejectMutation.isPending ? 'Rejecting…' : 'Reject submission'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete certificate submission"
        description="This permanently deletes the submission and stored certificate file."
        confirmLabel="Delete"
        isSubmitting={deleteMutation.isPending}
      />
    </div>
  )
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs text-ink/45">{label}</p>
      <p className="text-ink font-medium">{value || '—'}</p>
    </div>
  )
}

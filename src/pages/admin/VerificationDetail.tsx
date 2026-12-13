import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle2, XCircle, Eye } from 'lucide-react'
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
  const { showToast } = useToast()
  const qc = useQueryClient()
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const { data: verification, isLoading } = useQuery({
    queryKey: ['admin-verification', id],
    queryFn: () => adminApi.getVerification(id!),
    enabled: !!id,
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

  if (isLoading) return <SkeletonRows rows={4} />
  if (!verification) return <p className="text-sm text-ink/55">Submission not found.</p>

  const canDecide = verification.status === 'PENDING' || verification.status === 'PROCESSING' || verification.status === 'MANUAL_REVIEW'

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
          {verification.rejectionReason && (
            <div className="bg-rejected/8 border border-rejected/20 rounded-sm px-3.5 py-2.5 text-sm text-rejected mb-4">
              Previously rejected: {verification.rejectionReason}
            </div>
          )}
          {verification.reviewedAt && (
            <p className="text-xs text-ink/45 mb-4">Reviewed {formatDateTime(verification.reviewedAt)}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => setApproveOpen(true)} disabled={!canDecide}>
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

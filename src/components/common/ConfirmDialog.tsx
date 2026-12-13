import { Modal } from './Modal'
import { AlertTriangle } from 'lucide-react'

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  isSubmitting = false,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  danger?: boolean
  isSubmitting?: boolean
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="flex gap-3 mb-5">
        {danger && (
          <div className="h-9 w-9 rounded-full bg-rejected/10 flex items-center justify-center shrink-0">
            <AlertTriangle size={17} className="text-rejected" />
          </div>
        )}
        <p className="text-sm text-ink/70 leading-relaxed">{description}</p>
      </div>
      <div className="flex justify-end gap-2">
        <button className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </button>
        <button
          className={danger ? 'btn-danger' : 'btn-primary'}
          onClick={onConfirm}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

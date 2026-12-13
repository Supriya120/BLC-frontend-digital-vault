import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, KeyRound, Eye, EyeOff, Copy, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { SkeletonRows } from '@/components/common/Skeleton'
import { Modal } from '@/components/common/Modal'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { passwordVaultApi } from '@/api/passwordVaultApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import type { PasswordVaultItem } from '@/types'

export default function PasswordVault() {
  const { showToast } = useToast()
  const qc = useQueryClient()
  const [addOpen, setAddOpen] = useState(false)
  const [revealed, setRevealed] = useState<Record<string, string>>({})
  const [pendingDelete, setPendingDelete] = useState<PasswordVaultItem | null>(null)
  const [showFormPassword, setShowFormPassword] = useState(false)
  const addFormRef = useRef<HTMLFormElement>(null)

  const { data: items, isLoading } = useQuery({ queryKey: ['password-vault'], queryFn: () => passwordVaultApi.list() })

  const createMutation = useMutation({
    mutationFn: passwordVaultApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['password-vault'] })
      showToast('Password entry saved.', 'success')
      addFormRef.current?.reset()
      setShowFormPassword(false)
      setAddOpen(false)
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => passwordVaultApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['password-vault'] })
      showToast('Entry deleted.', 'success')
      setPendingDelete(null)
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  async function toggleReveal(item: PasswordVaultItem) {
    if (revealed[item.id]) {
      setRevealed((prev) => {
        const next = { ...prev }
        delete next[item.id]
        return next
      })
      return
    }
    try {
      const password = await passwordVaultApi.reveal(item.id)
      setRevealed((prev) => ({ ...prev, [item.id]: password }))
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not reveal password.'), 'error')
    }
  }

  return (
    <div>
      <PageHeader
        title="Password Vault"
        description="Store login credentials securely. Passwords are never shown by default."
        action={
          <button className="btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add entry
          </button>
        }
      />

      {isLoading && <SkeletonRows rows={3} />}

      {!isLoading && (items ?? []).length === 0 && (
        <EmptyState
          icon={KeyRound}
          title="No passwords saved"
          description="Add your first credential to keep it encrypted and out of harm's way."
          action={
            <button className="btn-primary" onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Add entry
            </button>
          }
        />
      )}

      <div className="space-y-3">
        {(items ?? []).map((item) => (
          <div key={item.id} className="register-card p-4 flex items-center gap-4">
            <div className="h-9 w-9 rounded-sm bg-vault/8 flex items-center justify-center shrink-0">
              <KeyRound size={16} className="text-vault" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink truncate">{item.title}</p>
              <p className="text-xs text-ink/50 truncate">{item.username}{item.website ? ` · ${item.website}` : ''}</p>
            </div>
            <div className="font-mono text-sm text-ink/70 w-36 truncate text-right">
              {revealed[item.id] ?? '••••••••••••'}
            </div>
            <button
              className="text-ink/40 hover:text-ink/70 p-1.5"
              onClick={() => toggleReveal(item)}
              aria-label="Toggle reveal"
            >
              {revealed[item.id] ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            {revealed[item.id] && (
              <button
                className="text-ink/40 hover:text-ink/70 p-1.5"
                onClick={() => { navigator.clipboard.writeText(revealed[item.id]); showToast('Copied to clipboard.', 'info') }}
                aria-label="Copy password"
              >
                <Copy size={16} />
              </button>
            )}
            <button
              className="text-ink/40 hover:text-rejected p-1.5"
              onClick={() => setPendingDelete(item)}
              aria-label="Delete entry"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add password entry">
        <form
          ref={addFormRef}
          onSubmit={(e) => {
            e.preventDefault()
            const form = new FormData(e.currentTarget)
            createMutation.mutate({
              title: String(form.get('title')),
              username: String(form.get('username')),
              password: String(form.get('password')),
              website: String(form.get('website') || ''),
              notes: String(form.get('notes') || ''),
            })
          }}
          className="space-y-4"
        >
          <div>
            <label className="field-label">Title</label>
            <input name="title" className="input-field" required />
          </div>
          <div>
            <label className="field-label">Username / Email</label>
            <input name="username" className="input-field" required />
          </div>
          <div>
            <label className="field-label">Password</label>
            <div className="relative">
              <input
                name="password"
                type={showFormPassword ? 'text' : 'password'}
                className="input-field pr-11"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 px-3 text-ink/45 hover:text-ink/75"
                onClick={() => setShowFormPassword((visible) => !visible)}
                aria-label={showFormPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showFormPassword}
              >
                {showFormPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div>
            <label className="field-label">Website (optional)</label>
            <input name="website" className="input-field" />
          </div>
          <div>
            <label className="field-label">Notes (optional)</label>
            <textarea name="notes" className="input-field" rows={2} />
          </div>
          <button className="btn-primary w-full" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Saving…' : 'Save entry'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete.id)}
        title="Delete password entry"
        description={`Delete "${pendingDelete?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        isSubmitting={deleteMutation.isPending}
      />
    </div>
  )
}

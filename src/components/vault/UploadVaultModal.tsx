import { useEffect, useState } from 'react'
import { Modal } from '@/components/common/Modal'
import { CameraCapture } from '@/components/scanner/CameraCapture'
import { UploadCloud, Camera, FileCheck2, RotateCcw } from 'lucide-react'
import { CATEGORIES, CATEGORY_LABELS } from '@/utils/constants'
import type { VaultCategory } from '@/types'

type Mode = 'choose' | 'camera'

export function UploadVaultModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (data: { title: string; description: string; category: VaultCategory; file: File | null }) => void
  isSubmitting: boolean
}) {
  const [mode, setMode] = useState<Mode>('choose')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<VaultCategory>('PERSONAL_DOCUMENTS')
  const [file, setFile] = useState<File | null>(null)

  const reset = () => {
    setTitle(''); setDescription(''); setCategory('PERSONAL_DOCUMENTS'); setFile(null); setMode('choose')
  }

  useEffect(() => {
    if (!open) {
      setTitle('')
      setDescription('')
      setCategory('PERSONAL_DOCUMENTS')
      setFile(null)
      setMode('choose')
    }
  }, [open])

  function handleCapture(captured: File) {
    setFile(captured)
    setMode('choose')
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title="Upload document">
      {mode === 'camera' ? (
        <CameraCapture
          fileNamePrefix="vault-document"
          onCapture={handleCapture}
          onCancel={() => setMode('choose')}
        />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit({ title, description, category, file })
          }}
          className="space-y-4"
        >
          {file ? (
            <div className="flex items-center gap-3 border border-ink/15 rounded-sm px-4 py-3 bg-white">
              <FileCheck2 size={18} className="text-vault shrink-0" />
              <span className="text-sm text-ink/70 truncate flex-1">{file.name}</span>
              <button
                type="button"
                className="text-xs text-vault hover:underline shrink-0 inline-flex items-center gap-1"
                onClick={() => setFile(null)}
              >
                <RotateCcw size={13} /> Replace
              </button>
            </div>
          ) : (
            <div className="border border-dashed border-ink/20 rounded-sm py-6 flex flex-col items-center gap-3">
              <span className="text-sm text-ink/55 text-center px-4">
                Upload a file, or scan an insurance policy, property paper, or certificate with your camera.
              </span>
              <div className="flex flex-wrap justify-center gap-2">
                <label className="btn-secondary cursor-pointer !py-2 text-xs">
                  <UploadCloud size={14} />
                  Choose file
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                <button type="button" className="btn-secondary !py-2 text-xs" onClick={() => setMode('camera')}>
                  <Camera size={14} />
                  Use camera
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="field-label">Title</label>
            <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="field-label">Category</label>
            <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value as VaultCategory)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">Notes (optional)</label>
            <textarea className="input-field" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button className="btn-primary w-full" disabled={isSubmitting || !file}>
            {isSubmitting ? 'Uploading…' : 'Upload document'}
          </button>
        </form>
      )}
    </Modal>
  )
}

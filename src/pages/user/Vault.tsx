import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, UploadCloud, FolderLock } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { SkeletonRows } from '@/components/common/Skeleton'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Modal } from '@/components/common/Modal'
import { VaultItemCard } from '@/components/vault/VaultItemCard'
import { UploadVaultModal } from '@/components/vault/UploadVaultModal'
import { vaultApi } from '@/api/vaultApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { CATEGORIES, CATEGORY_LABELS } from '@/utils/constants'
import type { VaultCategory, VaultItem } from '@/types'

export default function Vault() {
  const { showToast } = useToast()
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<VaultCategory | 'ALL'>('ALL')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<VaultItem | null>(null)
  const [preview, setPreview] = useState<{ item: VaultItem; url: string; mimeType: string } | null>(null)

  const { data: items, isLoading } = useQuery({ queryKey: ['vault'], queryFn: () => vaultApi.list() })
  const previewMutation = useMutation({
    mutationFn: (item: VaultItem) => vaultApi.download(item.id).then((blob) => ({ item, blob })),
    onSuccess: ({ item, blob }) => {
      setPreview({
        item,
        url: URL.createObjectURL(blob),
        mimeType: blob.type || item.mimeType || '',
      })
    },
    onError: (error) => showToast(extractErrorMessage(error, 'Could not open this document.'), 'error'),
  })

  useEffect(() => {
    if (!preview) return
    return () => URL.revokeObjectURL(preview.url)
  }, [preview])

  const filtered = useMemo(() => {
    return (items ?? []).filter((i) => {
      const matchesCategory = category === 'ALL' || i.category === category
      const matchesSearch = !search || i.title.toLowerCase().includes(search.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [items, category, search])

  const uploadMutation = useMutation({
    mutationFn: (data: { title: string; description: string; category: VaultCategory; file: File | null }) => {
      const formData = new FormData()
      formData.append('title', data.title)
      formData.append('description', data.description)
      formData.append('category', data.category)
      if (data.file) formData.append('file', data.file)
      return vaultApi.create(formData)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['vault'] })
      showToast('Document uploaded successfully.', 'success')
      setUploadOpen(false)
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => vaultApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vault'] })
      showToast('Document deleted.', 'success')
      setPendingDelete(null)
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  return (
    <div>
      <PageHeader
        title="My Vault"
        description="Store and organize your important documents."
        action={
          <button className="btn-primary" onClick={() => setUploadOpen(true)}>
            <UploadCloud size={16} /> Upload document
          </button>
        }
      />

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
          <input
            className="input-field pl-9"
            placeholder="Search documents…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field w-auto"
          value={category}
          onChange={(e) => setCategory(e.target.value as VaultCategory | 'ALL')}
        >
          <option value="ALL">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
      </div>

      {isLoading && <SkeletonRows rows={4} />}

      {!isLoading && filtered.length === 0 && (
        <EmptyState
          icon={FolderLock}
          title="No documents yet"
          description="Upload your first document to start building your vault."
          action={
            <button className="btn-primary" onClick={() => setUploadOpen(true)}>
              <UploadCloud size={16} /> Upload document
            </button>
          }
        />
      )}

      {!isLoading && filtered.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map((item) => (
            <VaultItemCard
              key={item.id}
              item={item}
              onOpen={(document) => previewMutation.mutate(document)}
              onDownload={(i) => window.open(vaultApi.downloadUrl(i.id), '_blank')}
              onDelete={setPendingDelete}
            />
          ))}
        </div>
      )}

      <UploadVaultModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSubmit={(data) => uploadMutation.mutate(data)}
        isSubmitting={uploadMutation.isPending}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete.id)}
        title="Delete document"
        description={`Are you sure you want to delete "${pendingDelete?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        isSubmitting={deleteMutation.isPending}
      />

      <Modal
        open={!!preview || previewMutation.isPending}
        onClose={() => setPreview(null)}
        title={preview?.item.title ?? 'Open document'}
        maxWidth="max-w-4xl"
      >
        {previewMutation.isPending ? (
          <p className="text-sm text-ink/60">Opening document…</p>
        ) : preview && preview.mimeType.startsWith('image/') ? (
          <img src={preview.url} alt={preview.item.title} className="mx-auto max-h-[65vh] max-w-full object-contain" />
        ) : preview?.mimeType === 'application/pdf' ? (
          <iframe src={preview.url} title={preview.item.title} className="h-[65vh] w-full border-0" />
        ) : preview ? (
          <div className="space-y-3">
            <p className="text-sm text-ink/60">This file type cannot be previewed here. Download it to view the document.</p>
            <a
              className="btn-primary inline-flex"
              href={preview.url}
              download={preview.item.fileName || preview.item.title}
            >
              Download document
            </a>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

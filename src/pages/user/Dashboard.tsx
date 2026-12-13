import { useEffect, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Eye, FileText, KeyRound, HardDrive, UserCheck, ShieldCheck } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { Modal } from '@/components/common/Modal'
import { StatCard } from '@/components/dashboard/StatCard'
import { ActivityChart } from '@/components/dashboard/ActivityChart'
import { StorageChart } from '@/components/dashboard/StorageChart'
import { SkeletonRows } from '@/components/common/Skeleton'
import { StatusBadge } from '@/components/common/StatusBadge'
import { vaultApi } from '@/api/vaultApi'
import { extractErrorMessage } from '@/api/client'
import { passwordVaultApi } from '@/api/passwordVaultApi'
import { nomineeApi } from '@/api/nomineeApi'
import { verificationApi } from '@/api/verificationApi'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { formatBytes } from '@/utils/format'
import { CATEGORY_LABELS } from '@/utils/constants'
import type { VaultItem, VaultCategory } from '@/types'

export default function Dashboard() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [preview, setPreview] = useState<{ item: VaultItem; url: string; mimeType: string } | null>(null)

  const { data: items, isLoading: vaultLoading } = useQuery({ queryKey: ['vault'], queryFn: () => vaultApi.list() })
  const { data: passwords } = useQuery({ queryKey: ['password-vault'], queryFn: () => passwordVaultApi.list() })
  const { data: nominee } = useQuery({ queryKey: ['nominee'], queryFn: () => nomineeApi.get() })
  const { data: verification } = useQuery({ queryKey: ['verification-status'], queryFn: () => verificationApi.status() })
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

  const totalBytes = (items ?? []).reduce((sum, i) => sum + (i.fileSize ?? 0), 0)
  const categoryBreakdown = (items ?? []).reduce((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + 1
    return acc
  }, {} as Record<VaultCategory, number>)
  const recentDocuments = [...(items ?? [])]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  const activityData = [
    { label: 'Mon', count: 1 }, { label: 'Tue', count: 0 }, { label: 'Wed', count: 2 },
    { label: 'Thu', count: 1 }, { label: 'Fri', count: 3 }, { label: 'Sat', count: 0 }, { label: 'Sun', count: 1 },
  ]

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name?.split(' ')[0] ?? ''}`}
        description="An overview of your vault, nominee, and verification status."
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard icon={FileText} label="Total Documents" value={items?.length ?? (vaultLoading ? '—' : 0)} />
        <StatCard icon={KeyRound} label="Password Entries" value={passwords?.length ?? 0} />
        <StatCard icon={HardDrive} label="Vault Storage" value={formatBytes(totalBytes)} />
        <StatCard
          icon={UserCheck}
          label="Nominee Status"
          value={nominee ? nominee.status.charAt(0) + nominee.status.slice(1).toLowerCase() : 'None set'}
        />
        <StatCard
          icon={ShieldCheck}
          label="Verification Status"
          value={verification ? verification.status.replace('_', ' ').toLowerCase() : 'Not started'}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="Recent activity" description="Documents added this week" />
          <ActivityChart data={activityData} />
        </Card>
        <Card>
          <CardHeader title="Storage breakdown" description="Documents by category" />
          <StorageChart data={categoryBreakdown} />
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader
          title="Recent documents"
          description="Your latest uploaded documents"
          action={<Link to="/vault" className="text-xs text-vault hover:underline">View all</Link>}
        />
        {vaultLoading ? (
          <SkeletonRows rows={2} />
        ) : recentDocuments.length ? (
          <div className="divide-y divide-ink/8">
            {recentDocuments.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="h-9 w-9 rounded-sm bg-vault/8 flex items-center justify-center shrink-0">
                  <FileText size={16} className="text-vault" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink truncate">{item.title}</p>
                  <p className="text-xs text-ink/50">
                    {CATEGORY_LABELS[item.category]} · {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  className="btn-secondary !py-1.5 !px-2.5 text-xs shrink-0"
                  onClick={() => previewMutation.mutate(item)}
                  disabled={previewMutation.isPending}
                  aria-label={`View ${item.title}`}
                >
                  <Eye size={14} /> View
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink/50">
            No documents uploaded yet. <Link to="/vault" className="text-vault hover:underline">Upload a document</Link>
          </p>
        )}
      </Card>

      <div className="grid lg:grid-cols-2 gap-5 mt-5">
        <Card>
          <CardHeader title="Nominee" description="Who inherits access to your vault" />
          {nominee ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink">{nominee.name}</p>
                <p className="text-xs text-ink/50">{nominee.relationship} · {nominee.email}</p>
              </div>
              <StatusBadge status={nominee.status} />
            </div>
          ) : (
            <p className="text-sm text-ink/50">You haven't designated a nominee yet.</p>
          )}
        </Card>
        <Card>
          <CardHeader title="Death certificate verification" description="Required before nominee access can activate" />
          {verification ? (
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink/70">Submitted {new Date(verification.createdAt).toLocaleDateString()}</p>
              <StatusBadge status={verification.status} />
            </div>
          ) : (
            <p className="text-sm text-ink/50">No certificate has been submitted.</p>
          )}
        </Card>
      </div>

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.item.title ?? 'Document preview'}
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

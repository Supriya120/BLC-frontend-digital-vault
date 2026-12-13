import { useQuery } from '@tanstack/react-query'
import { ShieldOff, FolderLock } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { SkeletonRows } from '@/components/common/Skeleton'
import { CATEGORY_LABELS } from '@/utils/constants'
import { formatBytes, formatDate } from '@/utils/format'
import { nomineeApi } from '@/api/nomineeApi'
import { verificationApi } from '@/api/verificationApi'
import { vaultApi } from '@/api/vaultApi'

export default function NomineeDocuments() {
  const { data: assignment, isLoading: assignmentLoading } = useQuery({
    queryKey: ['nominee-assignment'],
    queryFn: () => nomineeApi.myAssignment(),
  })

  const { data: documents, isLoading: docsLoading } = useQuery({
    queryKey: ['inherited-documents', assignment?.ownerUser.id],
    queryFn: () => verificationApi.inheritedDocuments(assignment!.ownerUser.id),
    enabled: !!assignment?.accessGranted,
  })

  if (assignmentLoading) return <SkeletonRows rows={4} />

  if (!assignment?.accessGranted) {
    return (
      <div>
        <PageHeader title="Documents" />
        <EmptyState
          icon={ShieldOff}
          title="Access not yet activated"
          description="Inherited documents will appear here once the account owner's death is verified and your nominee access is activated. The server enforces this — it cannot be bypassed from this screen."
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Documents" description={`Inherited from ${assignment.ownerUser.name}`} />
      {docsLoading && <SkeletonRows rows={3} />}
      {!docsLoading && (documents ?? []).length === 0 && (
        <EmptyState icon={FolderLock} title="No documents available" description="This account owner has no documents shared for inheritance." />
      )}
      <div className="grid sm:grid-cols-2 gap-3">
        {(documents ?? []).map((doc) => (
          <div key={doc.id} className="register-card p-4">
            <p className="text-sm font-medium text-ink truncate">{doc.title}</p>
            {doc.description && <p className="text-xs text-ink/50 mt-0.5 truncate">{doc.description}</p>}
            <div className="flex items-center gap-2 mt-2 text-xs text-ink/45">
              <span className="px-1.5 py-0.5 bg-ink/5 rounded-sm">{CATEGORY_LABELS[doc.category]}</span>
              <span>{formatBytes(doc.fileSize)}</span>
              <span>{formatDate(doc.createdAt)}</span>
            </div>
            <a
              href={vaultApi.downloadUrl(doc.id)}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary w-full mt-3 !py-2 text-xs"
            >
              Download
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}

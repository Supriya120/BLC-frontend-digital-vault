import { useQuery } from '@tanstack/react-query'
import { useQueryClient } from '@tanstack/react-query'
import { ShieldCheck, ShieldOff, FileCheck2, FolderLock, UserCircle } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { StatCard } from '@/components/dashboard/StatCard'
import { SkeletonRows } from '@/components/common/Skeleton'
import { nomineeApi } from '@/api/nomineeApi'
import { verificationApi } from '@/api/verificationApi'
import { useAuth } from '@/context/AuthContext'
import { CertificateScanner } from '@/components/scanner/CertificateScanner'

export default function NomineeDashboard() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const { data: assignment, isLoading } = useQuery({ queryKey: ['nominee-assignment'], queryFn: () => nomineeApi.myAssignment() })
  const { data: certificate } = useQuery({
    queryKey: ['nominee-death-verification'],
    queryFn: () => verificationApi.status(),
  })

  const { data: documents } = useQuery({
    queryKey: ['inherited-documents', assignment?.ownerUser.id],
    queryFn: () => verificationApi.inheritedDocuments(assignment!.ownerUser.id),
    enabled: !!assignment?.accessGranted,
  })

  if (isLoading) return <SkeletonRows rows={4} />

  if (!assignment) {
    return (
      <div>
        <PageHeader title={`Welcome, ${user?.name?.split(' ')[0] ?? 'Nominee'}`} />
        <Card>
          <p className="text-sm text-ink/55">
            You haven't been assigned as a nominee for any account yet. Once someone designates you,
            you'll see their inheritance status here.
          </p>
        </Card>
      </div>
    )
  }

  const categories = new Set((documents ?? []).map((d) => d.category)).size

  const submitCertificate = async (file: File) => {
    const result = await verificationApi.upload(file)
    await queryClient.invalidateQueries({ queryKey: ['nominee-death-verification'] })
    await queryClient.invalidateQueries({ queryKey: ['nominee-assignment'] })
    return result
  }

  return (
    <div>
      <PageHeader title={`Welcome, ${user?.name?.split(' ')[0] ?? 'Nominee'}`} description="Nominee Dashboard" />

      {!certificate && (
        <div className="mb-6">
          <CertificateScanner onUpload={submitCertificate} />
        </div>
      )}

      {certificate && !assignment.accessGranted && (
        <Card className="mb-6">
          <p className="font-medium text-ink">Death certificate submitted</p>
          <p className="text-sm text-ink/55 mt-1">
            Status: {certificate.status}. The administrator must review and approve the certificate before vault access is activated.
          </p>
        </Card>
      )}

      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {assignment.accessGranted ? (
              <ShieldCheck size={22} className="text-verified" />
            ) : (
              <ShieldOff size={22} className="text-ink/30" />
            )}
            <div>
              <p className="font-serif text-lg text-ink">
                {assignment.accessGranted ? 'Verification Completed' : 'Awaiting Verification'}
              </p>
              <p className="text-sm text-ink/55">Deceased User: {assignment.ownerUser.name}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-ink/45">Vault Access</p>
            <p className={assignment.accessGranted ? 'text-verified font-medium' : 'text-ink/50 font-medium'}>
              {assignment.accessGranted ? '✓ Activated' : 'Not yet activated'}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={UserCircle} label="Relationship" value={assignment.nominee.relationship} />
        <StatCard icon={FileCheck2} label="Verification" value={assignment.verification?.status ?? 'Not started'} />
        <StatCard icon={FolderLock} label="Available Documents" value={assignment.accessGranted ? (documents?.length ?? 0) : 0} />
        <StatCard icon={FolderLock} label="Available Categories" value={assignment.accessGranted ? categories : 0} />
      </div>

      {!assignment.accessGranted && (
        <Card>
          <p className="text-sm text-ink/60">
            You cannot access this vault yet. Access unlocks only once the account owner's death is
            verified, their account is marked deceased, and your nominee status is active — all
            three at once, enforced by the server.
          </p>
        </Card>
      )}
    </div>
  )
}

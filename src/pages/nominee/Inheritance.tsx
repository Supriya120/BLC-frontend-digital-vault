import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { SkeletonRows } from '@/components/common/Skeleton'
import { StatusBadge } from '@/components/common/StatusBadge'
import { VerificationTimeline } from '@/components/scanner/VerificationTimeline'
import { nomineeApi } from '@/api/nomineeApi'
import { formatDate } from '@/utils/format'

export default function NomineeInheritance() {
  const { data: assignment, isLoading } = useQuery({ queryKey: ['nominee-assignment'], queryFn: () => nomineeApi.myAssignment() })

  if (isLoading) return <SkeletonRows rows={4} />
  if (!assignment) {
    return (
      <div>
        <PageHeader title="Inheritance Status" />
        <Card><p className="text-sm text-ink/55">No inheritance assignment found for your account.</p></Card>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Inheritance Status" description={`Tracking verification for ${assignment.ownerUser.name}`} />

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="Summary" />
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-ink/50">Deceased User</span><span className="font-medium text-ink">{assignment.ownerUser.name}</span></div>
            <div className="flex justify-between"><span className="text-ink/50">Relationship</span><span className="font-medium text-ink">{assignment.nominee.relationship}</span></div>
            <div className="flex justify-between items-center"><span className="text-ink/50">Nominee Status</span><StatusBadge status={assignment.nominee.status} /></div>
            <div className="flex justify-between items-center">
              <span className="text-ink/50">Verification Status</span>
              <StatusBadge status={assignment.verification?.status ?? 'PENDING'} />
            </div>
            {assignment.verification?.reviewedAt && (
              <div className="flex justify-between"><span className="text-ink/50">Reviewed</span><span className="text-ink/70">{formatDate(assignment.verification.reviewedAt)}</span></div>
            )}
          </div>
        </Card>
        <VerificationTimeline verification={assignment.verification ?? null} />
      </div>
    </div>
  )
}

import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { useAuth } from '@/context/AuthContext'

export default function AdminSettings() {
  const { user } = useAuth()

  return (
    <div>
      <PageHeader title="Settings" description="Admin console preferences." />
      <Card className="max-w-lg">
        <CardHeader title="Admin account" />
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-ink/50">Name</span><span className="font-medium text-ink">{user?.name}</span></div>
          <div className="flex justify-between"><span className="text-ink/50">Email</span><span className="font-medium text-ink">{user?.email}</span></div>
          <div className="flex justify-between"><span className="text-ink/50">Role</span><span className="font-medium text-ink">{user?.role}</span></div>
        </div>
        <p className="text-xs text-ink/40 mt-5">
          Service credentials (OCR, email, SMS, storage) are configured through environment
          variables on the backend and are never exposed to this console.
        </p>
      </Card>
    </div>
  )
}

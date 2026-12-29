import { useState, type ReactNode } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { SkeletonRows } from '@/components/common/Skeleton'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { adminApi } from '@/api/adminApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { formatDate, formatDateTime } from '@/utils/format'

export default function AdminUserDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const qc = useQueryClient()
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data: user, isLoading } = useQuery({
    queryKey: ['admin-user', id],
    queryFn: () => adminApi.getUser(id!),
    enabled: !!id,
  })

  const suspendMutation = useMutation({
    mutationFn: () => adminApi.suspendUser(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-user', id] }); showToast('User suspended.', 'success') },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const activateMutation = useMutation({
    mutationFn: () => adminApi.activateUser(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-user', id] }); showToast('User activated.', 'success') },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const deceasedMutation = useMutation({
    mutationFn: () => adminApi.setUserStatus(id!, 'DECEASED'),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-user', id] }); showToast('User status restored to deceased.', 'success') },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteUser(id!),
    onSuccess: () => {
      showToast('User deleted.', 'success')
      navigate('/admin/users')
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  if (isLoading) return <SkeletonRows rows={4} />
  if (!user) return <p className="text-sm text-ink/55">User not found.</p>

  return (
    <div>
      <Link to="/admin/users" className="inline-flex items-center gap-1.5 text-sm text-ink/55 hover:text-ink mb-4">
        <ArrowLeft size={14} /> Back to users
      </Link>
      <PageHeader
        title={user.name}
        description={user.email}
        action={
          user.status === 'SUSPENDED' && !user.isDeceased ? (
            <button className="btn-primary" onClick={() => activateMutation.mutate()} disabled={activateMutation.isPending}>
              Activate user
            </button>
          ) : user.status === 'SUSPENDED' && user.isDeceased ? (
            <button className="btn-secondary" onClick={() => deceasedMutation.mutate()} disabled={deceasedMutation.isPending}>
              Set deceased
            </button>
          ) : user.status === 'ACTIVE' || user.status === 'DECEASED' ? (
            <button className="btn-danger" onClick={() => suspendMutation.mutate()} disabled={suspendMutation.isPending}>
              {user.status === 'DECEASED' ? 'Deactivate user' : 'Suspend user'}
            </button>
          ) : undefined
        }
      />

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="Account" />
          <div className="space-y-3 text-sm">
            <Row label="Role" value={user.role} />
            <Row label="Status" value={<StatusBadge status={user.status} />} />
            <Row label="Phone" value={user.phone || '—'} />
            <Row label="Deceased" value={user.isDeceased ? 'Yes' : 'No'} />
            <Row label="Death verified at" value={user.deathVerifiedAt ? formatDateTime(user.deathVerifiedAt) : '—'} />
            <Row label="Joined" value={formatDate(user.createdAt)} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Notes" />
          <p className="text-sm text-ink/55">
            Nominee relationships and verification history for this user can be reviewed from the
            Nominees and Death Certificate Verification sections of the admin console.
          </p>
        </Card>
      </div>
      <div className="mt-5">
        <button className="btn-danger" onClick={() => setDeleteOpen(true)}>
          <Trash2 size={16} /> Delete user
        </button>
      </div>
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete user"
        description={`This permanently deletes ${user.name}'s account and associated data.`}
        confirmLabel="Delete"
        isSubmitting={deleteMutation.isPending}
        danger
      />
    </div>
  )
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-ink/50">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  )
}

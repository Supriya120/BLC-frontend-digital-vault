import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Users, ShieldAlert } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { SkeletonRows } from '@/components/common/Skeleton'
import { StatusBadge } from '@/components/common/StatusBadge'
import { nomineeApi, type NomineePayload } from '@/api/nomineeApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { RELATIONSHIPS } from '@/utils/constants'
import { fullNameSchema, gmailEmailSchema, phoneSchema } from '@/utils/validation'

const schema = z.object({
  name: fullNameSchema,
  email: gmailEmailSchema,
  phone: phoneSchema,
  relationship: z.string().min(1, 'Select a relationship'),
})
type FormValues = z.infer<typeof schema>

export default function NomineePage() {
  const { showToast } = useToast()
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)

  const { data: nominee, isLoading } = useQuery({ queryKey: ['nominee'], queryFn: () => nomineeApi.get() })

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: nominee
      ? { name: nominee.name, email: nominee.email, phone: nominee.phone, relationship: nominee.relationship }
      : undefined,
  })

  const saveMutation = useMutation({
    mutationFn: (payload: NomineePayload) => (nominee ? nomineeApi.change(payload) : nomineeApi.create(payload)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['nominee'] })
      showToast(nominee ? 'Nominee updated.' : 'Nominee added. Share the sign-up instructions with them.', 'success')
      setEditing(false)
      reset()
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  const onSubmit = async (values: FormValues) => {
    if (saveMutation.isPending) return
    try {
      await saveMutation.mutateAsync(values)
    } catch {
      // Mutation error handling is provided by onError.
    }
  }

  return (
    <div>
      <PageHeader
        title="Nominee"
        description="Designate exactly one person to inherit access to your vault after verified death."
      />

      {isLoading && <SkeletonRows rows={2} />}

      {!isLoading && !nominee && !editing && (
        <EmptyState
          icon={Users}
          title="No nominee designated"
          description="Your vault has no inheritance path yet. Add a nominee to make sure your records reach the right person."
          action={<button className="btn-primary" onClick={() => setEditing(true)}>Add nominee</button>}
        />
      )}

      {!isLoading && nominee && !editing && (
        <Card>
          <CardHeader
            title="Current Nominee"
            action={<button className="btn-secondary" onClick={() => setEditing(true)}>Change Nominee</button>}
          />
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><p className="text-ink/45 text-xs mb-0.5">Name</p><p className="text-ink font-medium">{nominee.name}</p></div>
            <div><p className="text-ink/45 text-xs mb-0.5">Email</p><p className="text-ink font-medium">{nominee.email}</p></div>
            <div><p className="text-ink/45 text-xs mb-0.5">Phone</p><p className="text-ink font-medium">{nominee.phone}</p></div>
            <div><p className="text-ink/45 text-xs mb-0.5">Relationship</p><p className="text-ink font-medium">{nominee.relationship}</p></div>
          </div>
          <div className="mt-4 pt-4 border-t border-ink/10 flex items-center justify-between">
            <span className="text-sm text-ink/60">Nominee status</span>
            <StatusBadge status={nominee.status} />
          </div>
          <div className="mt-4 flex items-start gap-2.5 bg-vault/6 border border-vault/15 rounded-sm px-3.5 py-3">
            <ShieldAlert size={15} className="text-vault mt-0.5 shrink-0" />
            <p className="text-xs text-ink/60 leading-relaxed">
              {nominee.status === 'PENDING'
                ? 'Pending is expected after designation. Ask your nominee to register using this exact email address. Their status becomes active only after your death certificate is verified; until then, they cannot access your vault.'
                : 'Your nominee cannot access your vault while your account is active. Access unlocks only after a death certificate is verified and your nominee is activated — this is enforced by the server, not by this screen.'}
            </p>
          </div>
        </Card>
      )}

      {editing && (
        <Card className="max-w-lg">
          <CardHeader title={nominee ? 'Change nominee' : 'Add nominee'} description={nominee ? 'This replaces any prior nominee entirely.' : 'The nominee must register with this email address to link their account.'} />
          {nominee && (
            <div className="bg-pending/8 border border-pending/20 rounded-sm px-3.5 py-2.5 text-xs text-pending mb-4">
              Changing your nominee deactivates the previous one and is recorded in the audit log.
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="field-label">Nominee Full Name</label>
              <input className="input-field" {...register('name')} />
              {errors.name && <p className="field-error">{errors.name.message}</p>}
            </div>
            <div>
              <label className="field-label">Email</label>
              <input className="input-field" type="email" {...register('email')} />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>
            <div>
              <label className="field-label">Phone Number</label>
              <input
                className="input-field"
                {...register('phone')}
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                autoComplete="tel"
                title="Phone number must be exactly 10 digits"
                required
              />
              {errors.phone && <p className="field-error">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="field-label">Relationship</label>
              <select className="input-field" {...register('relationship')}>
                <option value="">Select relationship</option>
                {RELATIONSHIPS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {errors.relationship && <p className="field-error">{errors.relationship.message}</p>}
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn-secondary flex-1" onClick={() => { setEditing(false); reset() }}>
                Cancel
              </button>
              <button className="btn-primary flex-1" disabled={isSubmitting || saveMutation.isPending}>
                {isSubmitting || saveMutation.isPending ? 'Saving…' : nominee ? 'Save changes' : 'Add nominee'}
              </button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}

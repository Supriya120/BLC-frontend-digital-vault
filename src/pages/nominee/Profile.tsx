import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { useAuth } from '@/context/AuthContext'
import { userApi } from '@/api/userApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { initials } from '@/utils/format'
import { fullNameSchema, phoneSchema } from '@/utils/validation'

const schema = z.object({ name: fullNameSchema, phone: phoneSchema })
type FormValues = z.infer<typeof schema>

export default function NomineeProfile() {
  const { user, refreshUser } = useAuth()
  const { showToast } = useToast()

  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: user ? { name: user.name, phone: user.phone ?? '' } : undefined,
  })

  const updateMutation = useMutation({
    mutationFn: userApi.updateMe,
    onSuccess: async () => { await refreshUser(); showToast('Profile updated.', 'success') },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  })

  if (!user) return null

  return (
    <div>
      <PageHeader title="Profile" />
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-1 flex flex-col items-center text-center">
          <div className="h-16 w-16 rounded-full bg-vault/10 text-vault flex items-center justify-center text-lg font-medium mb-3">
            {initials(user.name)}
          </div>
          <p className="font-medium text-ink">{user.name}</p>
          <p className="text-sm text-ink/50">{user.email}</p>
          <p className="text-xs text-ink/40 mt-2">Nominee account</p>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader title="Personal information" />
          <form onSubmit={handleSubmit((values) => updateMutation.mutate(values))} className="space-y-4">
            <div>
              <label className="field-label">Full name</label>
              <input className="input-field" {...register('name')} />
              {errors.name && <p className="field-error">{errors.name.message}</p>}
            </div>
            <div>
              <label className="field-label">Email</label>
              <input className="input-field opacity-60" value={user.email} disabled />
            </div>
            <div>
              <label className="field-label">Phone</label>
              <input className="input-field" {...register('phone')} autoComplete="tel" required />
              {errors.phone && <p className="field-error">{errors.phone.message}</p>}
            </div>
            <button className="btn-primary" disabled={isSubmitting || !isDirty}>
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </Card>
      </div>
    </div>
  )
}

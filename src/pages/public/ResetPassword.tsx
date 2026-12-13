import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { authApi } from '@/api/authApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { strongPasswordSchema } from '@/utils/validation'

const schema = z.object({
  password: strongPasswordSchema,
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] })
type FormValues = z.infer<typeof schema>

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues) => {
    setServerError('')
    try {
      await authApi.resetPassword(token, values.password)
      showToast('Password updated. Please log in.', 'success')
      navigate('/login')
    } catch (err) {
      setServerError(extractErrorMessage(err, 'This reset link is invalid or has expired.'))
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <ShieldCheck size={22} className="text-vault" />
          <span className="font-serif text-lg text-ink">Digital Inheritance Vault</span>
        </div>
        <div className="register-card p-7">
          <h1 className="font-serif text-xl text-ink mb-1">Choose a new password</h1>
          <p className="text-sm text-ink/55 mb-6">Make it something you haven't used before.</p>
          {serverError && (
            <div className="text-sm text-rejected bg-rejected/8 border border-rejected/20 rounded-sm px-3 py-2 mb-4">{serverError}</div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="field-label">New password</label>
              <input className="input-field" type="password" {...register('password')} />
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>
            <div>
              <label className="field-label">Confirm new password</label>
              <input className="input-field" type="password" {...register('confirmPassword')} />
              {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
            </div>
            <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save password'}</button>
          </form>
          <p className="text-sm text-ink/55 text-center mt-6">
            <Link to="/login" className="text-vault hover:underline">Back to log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

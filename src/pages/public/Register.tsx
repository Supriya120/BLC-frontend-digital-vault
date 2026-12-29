import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { fullNameSchema, gmailEmailSchema, phoneSchema, strongPasswordSchema } from '@/utils/validation'

const schema = z.object({
  name: fullNameSchema,
  email: gmailEmailSchema,
  phone: phoneSchema,
  password: strongPasswordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})
type FormValues = z.infer<typeof schema>

export default function Register() {
  const { register: registerUser } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (values: FormValues) => {
    setServerError('')
    try {
      await registerUser(values.name, values.email, values.password, values.phone)
      showToast('Account created. Welcome to your vault.', 'success')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Could not create your account.'))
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
          <h1 className="font-serif text-xl text-ink mb-1">Create your vault</h1>
          <p className="text-sm text-ink/55 mb-6">Your account starts as the sole owner of your vault.</p>

          {serverError && (
            <div className="text-sm text-rejected bg-rejected/8 border border-rejected/20 rounded-sm px-3 py-2 mb-4">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="field-label">Full name</label>
              <input className="input-field" {...register('name')} autoComplete="name" />
              {errors.name && <p className="field-error">{errors.name.message}</p>}
            </div>
            <div>
              <label className="field-label">Email</label>
              <input className="input-field" type="email" {...register('email')} autoComplete="email" />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>
            <div>
              <label className="field-label">Phone</label>
              <input
                className="input-field"
                {...register('phone', {
                  onChange: (event) => {
                    event.target.value = event.target.value.replace(/\D/g, '').slice(0, 10)
                  },
                })}
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                autoComplete="tel"
                required
              />
              {errors.phone && <p className="field-error">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="field-label">Password</label>
              <div className="relative">
                <input
                  className="input-field pr-11"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/55 hover:text-ink"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>
            <div>
              <label className="field-label">Confirm password</label>
              <div className="relative">
                <input
                  className="input-field pr-11"
                  type={showConfirmPassword ? 'text' : 'password'}
                  {...register('confirmPassword')}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/55 hover:text-ink"
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
            </div>
            <button className="btn-primary w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="text-sm text-ink/55 text-center mt-6">
            Already have an account? <Link to="/login" className="text-vault hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

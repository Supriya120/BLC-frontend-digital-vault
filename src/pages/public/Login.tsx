import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { gmailEmailSchema } from '@/utils/validation'

const schema = z.object({
  email: gmailEmailSchema,
  password: z.string().min(1, 'Password is required'),
})
type FormValues = z.infer<typeof schema>

const roleHome: Record<string, string> = {
  ADMIN: '/admin/dashboard',
  USER: '/dashboard',
  NOMINEE: '/nominee/dashboard',
}

export default function Login() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const emailFromLink = searchParams.get('email') ?? ''
  const nextFromLink = searchParams.get('next') ?? ''
  const [serverError, setServerError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: emailFromLink, password: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setServerError('')
    try {
      const user = await login(values.email, values.password)
      showToast(`Welcome back, ${user.name.split(' ')[0]}.`, 'success')
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname
      const nomineeDestination = user.role === 'NOMINEE' && (
        nextFromLink === '/nominee/dashboard'
        || nextFromLink === '/nominee/inheritance'
        || nextFromLink === '/nominee/documents'
      ) ? nextFromLink : null
      navigate(nomineeDestination ?? from ?? roleHome[user.role] ?? '/dashboard', { replace: true })
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Incorrect email or password.'))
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
          <h1 className="font-serif text-xl text-ink mb-1">Log in</h1>
          <p className="text-sm text-ink/55 mb-6">Access your vault, nominee dashboard, or admin console.</p>

          {serverError && (
            <div className="text-sm text-rejected bg-rejected/8 border border-rejected/20 rounded-sm px-3 py-2 mb-4">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="field-label">Email</label>
              <input className="input-field" type="email" {...register('email')} autoComplete="email" />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>
            <div>
              <label className="field-label">Password</label>
              <div className="relative">
                <input
                  className="input-field pr-11"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  autoComplete="current-password"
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
            <button className="btn-primary w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Logging in…' : 'Log in'}
            </button>
            <div className="text-center">
              <Link to="/forgot-password" className="text-xs text-vault hover:underline">Forgot password?</Link>
            </div>
          </form>

          <p className="text-sm text-ink/55 text-center mt-6">
            Don't have an account? <Link to="/register" className="text-vault hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

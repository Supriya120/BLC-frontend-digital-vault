import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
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
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (values: FormValues) => {
    setServerError('')
    try {
      const user = await login(values.email, values.password)
      showToast(`Welcome back, ${user.name.split(' ')[0]}.`, 'success')
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname
      navigate(from ?? roleHome[user.role] ?? '/dashboard', { replace: true })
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
              <div className="flex items-center justify-between mb-1.5">
                <label className="field-label !mb-0">Password</label>
                <Link to="/forgot-password" className="text-xs text-vault hover:underline">Forgot password?</Link>
              </div>
              <input className="input-field" type="password" {...register('password')} autoComplete="current-password" />
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>
            <button className="btn-primary w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="text-sm text-ink/55 text-center mt-6">
            Don't have an account? <Link to="/register" className="text-vault hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

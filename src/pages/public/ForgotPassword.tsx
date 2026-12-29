import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useSearchParams } from 'react-router-dom'
import { ShieldCheck, MailCheck } from 'lucide-react'
import { useState } from 'react'
import { authApi } from '@/api/authApi'
import { extractErrorMessage } from '@/api/client'
import { gmailEmailSchema } from '@/utils/validation'

const schema = z.object({ email: gmailEmailSchema })
type FormValues = z.infer<typeof schema>

export default function ForgotPassword() {
  const [searchParams] = useSearchParams()
  const emailFromLink = searchParams.get('email') ?? ''
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: emailFromLink },
  })

  const onSubmit = async (values: FormValues) => {
    setServerError('')
    try {
      await authApi.forgotPassword(values.email)
      setSent(true)
    } catch (err) {
      setServerError(extractErrorMessage(err))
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
          {sent ? (
            <div className="text-center py-2">
              <MailCheck size={28} className="text-verified mx-auto mb-3" />
              <h1 className="font-serif text-lg text-ink mb-1">Check your email</h1>
              <p className="text-sm text-ink/55">
                If an account exists for that address, a sign-in link is on its way.
              </p>
              <Link to="/login" className="text-sm text-vault hover:underline mt-4 inline-block">Back to log in</Link>
            </div>
          ) : (
            <>
              <h1 className="font-serif text-xl text-ink mb-1">Reset your password</h1>
              <p className="text-sm text-ink/55 mb-6">We'll email you a sign-in link to open the app.</p>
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
                <button className="btn-primary w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
              <p className="text-sm text-ink/55 text-center mt-6">
                <Link to="/login" className="text-vault hover:underline">Back to log in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

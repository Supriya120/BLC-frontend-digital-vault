import { useState } from 'react'
import { Mail, MapPin } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { fullNameSchema, gmailEmailSchema } from '@/utils/validation'

const schema = z.object({
  name: fullNameSchema,
  email: gmailEmailSchema,
  message: z.string().trim().min(1, 'Enter a message'),
})
type FormValues = z.infer<typeof schema>

export default function Contact() {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <p className="label-eyebrow mb-3">Contact</p>
      <h1 className="font-serif text-3xl text-ink mb-8">Questions about your vault or a nominee case</h1>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-5">
          <div className="flex items-start gap-3">
            <Mail size={18} className="text-vault mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ink">Email support</p>
              <p className="text-sm text-ink/55">support@inheritancevault.example</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin size={18} className="text-vault mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ink">Verification escalations</p>
              <p className="text-sm text-ink/55">For urgent nominee-access matters, mention your case reference.</p>
            </div>
          </div>
        </div>

        <form
          className="register-card p-6 space-y-4"
          onSubmit={handleSubmit(() => setSent(true))}
        >
          {sent ? (
            <p className="text-sm text-verified">Message sent. We'll reply within one business day.</p>
          ) : (
            <>
              <div>
                <label className="field-label">Full name</label>
                <input className="input-field" {...register('name')} />
                {errors.name && <p className="field-error">{errors.name.message}</p>}
              </div>
              <div>
                <label className="field-label">Email</label>
                <input type="email" className="input-field" {...register('email')} />
                {errors.email && <p className="field-error">{errors.email.message}</p>}
              </div>
              <div>
                <label className="field-label">Message</label>
                <textarea className="input-field" rows={4} {...register('message')} />
                {errors.message && <p className="field-error">{errors.message.message}</p>}
              </div>
              <button className="btn-primary w-full">Send message</button>
            </>
          )}
        </form>
      </div>
    </div>
  )
}

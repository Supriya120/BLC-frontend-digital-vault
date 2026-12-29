import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ShieldCheck, ScanLine, Users, Lock, ArrowRight } from 'lucide-react'
import { CertificateScanner } from '@/components/scanner/CertificateScanner'
import { VerificationTimeline } from '@/components/scanner/VerificationTimeline'
import { verificationApi } from '@/api/verificationApi'
import { extractErrorMessage } from '@/api/client'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'

export default function Landing() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const { data: verification } = useQuery({
    queryKey: ['verification-status'],
    queryFn: () => verificationApi.status(),
    enabled: !!user,
  })

  async function handleUpload(file: File) {
    try {
      const result = await verificationApi.upload(file)
      queryClient.invalidateQueries({ queryKey: ['verification-status'] })
      showToast('Certificate submitted for verification.', 'success')
      return result
    } catch (err) {
      const message = extractErrorMessage(err, 'Could not process the certificate.')
      showToast(message, 'error')
      throw new Error(message)
    }
  }

  async function handlePublicUpload(file: File, ownerEmail: string, submittedByEmail: string) {
    try {
      const result = await verificationApi.publicUpload(file, ownerEmail, submittedByEmail)
      showToast('Certificate submitted directly for admin review.', 'success')
      return result
    } catch (err) {
      const message = extractErrorMessage(err, 'Could not submit the certificate.')
      showToast(message, 'error')
      throw new Error(message)
    }
  }

  return (
    <div>
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-24">
        <div className="max-w-2xl">
          <p className="label-eyebrow mb-4">A record for what matters, kept for who comes next</p>
          <h1 className="font-serif text-4xl md:text-5xl leading-[1.15] text-ink mb-6">
            Your documents, passwords, and instructions — held safely until the moment they're needed.
          </h1>
          <p className="text-ink/60 text-base leading-relaxed mb-8 max-w-lg">
            Digital Inheritance Vault stores what your family will need, and releases it to your
            chosen nominee only after a death certificate has been verified — never before.
          </p>
          <div className="flex gap-3">
            <Link to="/register" className="btn-primary">
              Start your vault <ArrowRight size={16} />
            </Link>
            <a href="#certificate-scanner" className="btn-secondary">
              Scan a certificate
            </a>
          </div>
        </div>
      </section>

      <section id="certificate-scanner" className="border-t border-ink/10 bg-white/40 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="max-w-2xl mb-8">
            <p className="label-eyebrow mb-2">Death certificate verification</p>
            <h2 className="font-serif text-3xl text-ink mb-3">Scan a certificate</h2>
            <p className="text-sm text-ink/60 leading-relaxed">
              Choose a certificate image or PDF, or capture one with your camera. You can preview it
              here before submitting it securely from your account.
            </p>
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <CertificateScanner
              onUpload={user ? handleUpload : undefined}
              onPublicUpload={!user ? handlePublicUpload : undefined}
              disabled={verification?.status === 'VERIFIED'}
            />
            {user ? (
              <VerificationTimeline verification={verification ?? null} />
            ) : (
              <div className="register-card p-6">
                <h3 className="font-serif text-lg text-ink mb-3">What happens next</h3>
                <ol className="space-y-4 text-sm text-ink/65">
                  <li><span className="font-medium text-vault">1.</span> Create an account or sign in to submit the certificate securely.</li>
                  <li><span className="font-medium text-vault">2.</span> The document is validated and its details are checked.</li>
                  <li><span className="font-medium text-vault">3.</span> An administrator reviews cases that need extra verification.</li>
                </ol>
                <p className="text-xs text-ink/45 mt-5">
                  Uploading a certificate does not immediately grant a nominee access to the vault.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-white/40">
        <div className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-8">
          {[
            { icon: Lock, title: 'Locked to you', text: 'Only you can open your vault while your account is active. No one else — not even your nominee — has a way in.' },
            { icon: ScanLine, title: 'Verified, not assumed', text: 'A death certificate is scanned, read, and checked against records before anything changes. Uncertain cases go to manual review.' },
            { icon: Users, title: 'One nominee, one path', text: 'Every vault has exactly one designated nominee, so there is never ambiguity about who inherits access.' },
          ].map((f) => (
            <div key={f.title}>
              <f.icon size={20} className="text-vault mb-3" />
              <h3 className="font-serif text-lg text-ink mb-1.5">{f.title}</h3>
              <p className="text-sm text-ink/60 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="register-card p-8 flex items-center gap-6 flex-wrap justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck size={22} className="text-vault" />
            <p className="font-serif text-lg text-ink">Three conditions must all be true before a nominee sees anything.</p>
          </div>
          <Link to="/features" className="text-sm text-vault font-medium hover:underline shrink-0">
            Read the access model →
          </Link>
        </div>
      </section>
    </div>
  )
}

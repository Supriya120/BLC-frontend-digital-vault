import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { UploadCloud, Camera, FileCheck2, AlertTriangle, RotateCcw } from 'lucide-react'
import { ACCEPTED_CERTIFICATE_TYPES, MAX_CERTIFICATE_SIZE_MB } from '@/utils/constants'
import type { DeathVerification } from '@/types'
import { CameraCapture } from './CameraCapture'

type Phase = 'choose' | 'camera' | 'preview' | 'uploading' | 'result' | 'error'

export function CertificateScanner({
  onUpload,
  onPublicUpload,
  disabled,
}: {
  onUpload?: (file: File) => Promise<DeathVerification>
  onPublicUpload?: (file: File, ownerEmail: string, submittedByEmail: string) => Promise<DeathVerification>
  disabled?: boolean
}) {
  const [phase, setPhase] = useState<Phase>('choose')
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<DeathVerification | null>(null)
  const [error, setError] = useState('')
  const [ownerEmail, setOwnerEmail] = useState('')
  const [submittedByEmail, setSubmittedByEmail] = useState('')

  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (progressTimer.current) clearInterval(progressTimer.current)
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function validate(f: File): string | null {
    if (!ACCEPTED_CERTIFICATE_TYPES.includes(f.type)) {
      return 'Please upload a JPG, PNG, or PDF file.'
    }
    if (f.size > MAX_CERTIFICATE_SIZE_MB * 1024 * 1024) {
      return `File is too large. Maximum size is ${MAX_CERTIFICATE_SIZE_MB}MB.`
    }
    return null
  }

  function selectFile(f: File) {
    const validationError = validate(f)
    if (validationError) {
      setError(validationError)
      setPhase('error')
      return
    }
    setFile(f)
    setPreviewUrl(f.type === 'application/pdf' ? '' : URL.createObjectURL(f))
    setPhase('preview')
  }


  async function submit() {
    if (!file) return
    if (!onUpload && (!onPublicUpload || !ownerEmail.trim() || !submittedByEmail.trim())) return
    setPhase('uploading')
    setProgress(8)
    setError('')

    // Real progress isn't streamed from the backend for a single request/
    // response upload call, so this gives honest visual feedback of an
    // in-flight operation without claiming false precision — it eases
    // toward 90% and only completes once the server actually responds.
    progressTimer.current = setInterval(() => {
      setProgress((p) => (p < 88 ? p + Math.max(1, (90 - p) * 0.08) : p))
    }, 220)

    try {
      const verification = onUpload
        ? await onUpload(file)
        : await onPublicUpload!(file, ownerEmail.trim(), submittedByEmail.trim())
      if (progressTimer.current) clearInterval(progressTimer.current)
      setProgress(100)
      setTimeout(() => {
        setResult(verification)
        setPhase('result')
      }, 300)
    } catch (err) {
      if (progressTimer.current) clearInterval(progressTimer.current)
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.')
      setPhase('error')
    }
  }

  function reset() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(null)
    setPreviewUrl('')
    setProgress(0)
    setResult(null)
    setError('')
    setOwnerEmail('')
    setPhase('choose')
  }

  return (
    <div className="register-card p-6">
      <div className="mb-5">
        <h3 className="font-serif text-lg text-ink">Death Certificate Verification</h3>
        <p className="text-sm text-ink/55 mt-0.5">
          Upload a clear scan or photo of the certificate. This does not grant nominee access by
          itself — it starts a verification process reviewed by our system and, where needed, an
          administrator.
        </p>
      </div>

      {phase === 'choose' && (
        <div
          className="border border-dashed border-ink/20 rounded-sm p-8 flex flex-col items-center text-center gap-4 bg-parchment2/40"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const dropped = e.dataTransfer.files?.[0]
            if (dropped) selectFile(dropped)
          }}
        >
          <div className="h-32 w-full max-w-xs rounded-sm border border-ink/10 bg-white flex items-center justify-center">
            <span className="text-xs text-ink/35 tracking-wide">SCAN AREA</span>
          </div>
          <p className="text-sm text-ink/55 -mt-1">Drag and drop a file here, or choose an option below</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <label className="btn-primary cursor-pointer">
              <UploadCloud size={16} />
              Upload Document
              <input
                type="file"
                className="hidden"
                accept={ACCEPTED_CERTIFICATE_TYPES.join(',')}
                disabled={disabled}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) selectFile(f)
                }}
              />
            </label>
            <button type="button" className="btn-secondary" onClick={() => setPhase('camera')} disabled={disabled}>
              <Camera size={16} />
              Use Camera
            </button>
          </div>
          <p className="text-xs text-ink/40">Accepted: JPG, PNG, PDF · up to {MAX_CERTIFICATE_SIZE_MB}MB</p>
        </div>
      )}

      {phase === 'camera' && (
        <CameraCapture
          fileNamePrefix="death-certificate"
          onCapture={selectFile}
          onCancel={() => setPhase('choose')}
        />
      )}

      {phase === 'preview' && file && (
        <div className="flex flex-col items-center gap-4">
          {previewUrl ? (
            <img src={previewUrl} alt="Certificate preview" className="max-h-64 rounded-sm border border-ink/10" />
          ) : (
            <div className="h-40 w-full max-w-xs rounded-sm border border-ink/10 bg-white flex flex-col items-center justify-center gap-2">
              <FileCheck2 size={22} className="text-vault/60" />
              <span className="text-xs text-ink/50">{file.name}</span>
            </div>
          )}
          <div className="flex flex-wrap gap-3 justify-center">
            <button type="button" className="btn-secondary" onClick={reset}>
              <RotateCcw size={16} /> Choose different file
            </button>
            {onUpload ? (
              <button type="button" className="btn-primary" onClick={submit} disabled={disabled}>
                Submit for verification
              </button>
            ) : onPublicUpload ? (
              <>
                <div className="w-full max-w-md grid gap-3 text-left">
                  <div>
                    <label className="field-label">Owner account email</label>
                    <input className="input-field" type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} />
                  </div>
                  <div>
                    <label className="field-label">Submitted by email (nominee or another person)</label>
                    <input className="input-field" type="email" value={submittedByEmail} onChange={(e) => setSubmittedByEmail(e.target.value)} />
                  </div>
                  <button type="button" className="btn-primary w-full" onClick={submit} disabled={disabled || !ownerEmail.trim() || !submittedByEmail.trim()}>
                    Submit directly for admin review
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-primary">Log in to submit</Link>
                <Link to="/register" className="btn-secondary">Create an account</Link>
              </>
            )}
          </div>
          {!onUpload && !onPublicUpload && (
            <p className="text-xs text-ink/50 text-center max-w-sm">
              Your certificate stays on this device until you sign in. Create an account or log in
              to submit it securely for verification.
            </p>
          )}
          {onPublicUpload && (
            <p className="text-xs text-ink/50 text-center max-w-md">
              The owner account must exist and have a designated nominee. Submitted-by email is recorded for review.
            </p>
          )}
        </div>
      )}

      {phase === 'uploading' && (
        <div className="flex flex-col items-center gap-4 py-4">
          <p className="text-sm text-ink/70">✓ File uploaded</p>
          <p className="text-sm text-ink/55">Processing certificate…</p>
          <div className="w-full max-w-sm">
            <div className="h-2 rounded-full bg-ink/10 overflow-hidden">
              <div
                className="h-full bg-vault rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-ink/45 mt-1.5 text-center">
              {progress < 40 ? 'Validating document…' : progress < 85 ? 'Extracting information (OCR)…' : 'Finalizing…'}
              {' '}{Math.round(progress)}%
            </p>
          </div>
        </div>
      )}

      {phase === 'result' && result && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-verified text-sm font-medium">
            <FileCheck2 size={16} /> Information extracted
          </div>
          {result.ocrData && (
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <Field label="Name" value={result.ocrData.fullName} />
              <Field label="Date of Birth" value={result.ocrData.dateOfBirth} />
              <Field label="Date of Death" value={result.ocrData.dateOfDeath} />
              <Field label="Certificate Number" value={result.ocrData.certificateNumber} />
              <Field label="Issuing Authority" value={result.ocrData.issuingAuthority} />
            </div>
          )}
          <div className="bg-pending/8 border border-pending/20 rounded-sm px-4 py-3 text-sm text-pending">
            Status: {result.status === 'MANUAL_REVIEW' ? 'PENDING ADMIN REVIEW' : result.status}
          </div>
          <p className="text-xs text-ink/45">
            This submission does not grant nominee access on its own. Access only unlocks once
            verification is approved, the account is marked deceased, and the nominee is active.
          </p>
        </div>
      )}

      {phase === 'error' && (
        <div className="flex flex-col items-center text-center gap-3 py-4">
          <AlertTriangle size={24} className="text-rejected" />
          <p className="text-sm text-rejected">{error}</p>
          <button type="button" className="btn-secondary" onClick={reset}>
            Try again
          </button>
        </div>
      )}
    </div>
  )
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs text-ink/45">{label}</p>
      <p className="text-ink font-medium">{value || '—'}</p>
    </div>
  )
}

import { Check, X, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import type { DeathVerification } from '@/types'
import { VERIFICATION_STEPS } from '@/utils/constants'

type StepState = 'done' | 'active' | 'rejected' | 'pending'

/**
 * The backend only tracks a coarse status (PENDING / PROCESSING / VERIFIED /
 * REJECTED / MANUAL_REVIEW) plus whatever OCR data it captured, but the
 * product spec calls for an 8-stage visual timeline. This derives the most
 * accurate step-by-step picture we can from what the server tells us,
 * without ever implying an access-relevant fact (like "Verified") that the
 * server hasn't actually confirmed. Because the admin approval transaction
 * is atomic (deceased + nominee activation + notifications all happen
 * together), a VERIFIED status means every downstream step is complete.
 */
function deriveStepStates(verification: DeathVerification | null): StepState[] {
  const n = VERIFICATION_STEPS.length
  if (!verification) return Array(n).fill('pending') as StepState[]

  const { status, ocrData } = verification
  const states: StepState[] = Array(n).fill('pending')

  // Step 0: Certificate Uploaded — true the moment a record exists.
  states[0] = 'done'

  if (status === 'REJECTED') {
    states[1] = 'done'
    states[2] = ocrData ? 'done' : 'rejected'
    states[3] = ocrData?.fullName ? 'done' : 'rejected'
    states[4] = 'rejected'
    return states
  }

  if (status === 'PENDING') {
    states[1] = 'active'
    return states
  }

  if (status === 'PROCESSING') {
    states[1] = 'done'
    states[2] = 'active'
    return states
  }

  if (status === 'MANUAL_REVIEW') {
    states[1] = 'done'
    states[2] = 'done'
    states[3] = ocrData?.fullName ? 'done' : 'active'
    states[4] = 'active'
    return states
  }

  if (status === 'VERIFIED') {
    // Atomic admin approval means everything downstream is also complete.
    for (let i = 1; i < n; i++) states[i] = 'done'
    return states
  }

  return states
}

export function VerificationTimeline({ verification }: { verification: DeathVerification | null }) {
  const states = deriveStepStates(verification)

  return (
    <div className="register-card p-5">
      <ol className="space-y-0">
        {VERIFICATION_STEPS.map((label, i) => {
          const state = states[i]
          const isLast = i === VERIFICATION_STEPS.length - 1
          return (
            <li key={label} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={clsx(
                    'h-7 w-7 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors',
                    state === 'done' && 'bg-verified border-verified text-white',
                    state === 'active' && 'border-vault text-vault bg-vault/10',
                    state === 'rejected' && 'border-rejected text-rejected bg-rejected/10',
                    state === 'pending' && 'border-ink/15 text-ink/30'
                  )}
                >
                  {state === 'done' && <Check size={14} />}
                  {state === 'active' && <Loader2 size={14} className="animate-spin" />}
                  {state === 'rejected' && <X size={14} />}
                  {state === 'pending' && <span className="text-[10px] font-medium">{i + 1}</span>}
                </div>
                {!isLast && (
                  <div
                    className={clsx(
                      'w-px flex-1 min-h-[22px]',
                      state === 'done' ? 'bg-verified/50' : 'bg-ink/10'
                    )}
                  />
                )}
              </div>
              <div className={clsx('pb-6', isLast && 'pb-0')}>
                <p
                  className={clsx(
                    'text-sm',
                    state === 'done' && 'text-ink font-medium',
                    state === 'active' && 'text-vault font-medium',
                    state === 'rejected' && 'text-rejected font-medium',
                    state === 'pending' && 'text-ink/40'
                  )}
                >
                  {label}
                </p>
                {state === 'active' && <p className="text-xs text-ink/45 mt-0.5">In progress…</p>}
                {state === 'rejected' && i === 4 && verification?.rejectionReason && (
                  <p className="text-xs text-rejected/80 mt-0.5">{verification.rejectionReason}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

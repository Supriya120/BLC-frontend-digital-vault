import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

type ToastKind = 'success' | 'error' | 'info'
interface Toast { id: string; kind: ToastKind; message: string }

interface ToastContextValue {
  showToast: (message: string, kind?: ToastKind) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

const ICONS: Record<ToastKind, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}

const STYLES: Record<ToastKind, string> = {
  success: 'border-verified/30 text-verified',
  error: 'border-rejected/30 text-rejected',
  info: 'border-vault/30 text-vault',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const activeToastKey = useRef<string | null>(null)
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showToast = useCallback((message: string, kind: ToastKind = 'info') => {
    const key = `${kind}:${message}`
    if (activeToastKey.current === key) return

    if (dismissTimer.current) clearTimeout(dismissTimer.current)
    activeToastKey.current = key
    const id = Math.random().toString(36).slice(2)
    setToast({ id, kind, message })

    if (kind !== 'error') {
      dismissTimer.current = setTimeout(() => {
        activeToastKey.current = null
        setToast(null)
      }, 4500)
    }
  }, [])

  const dismiss = () => {
    if (dismissTimer.current) clearTimeout(dismissTimer.current)
    activeToastKey.current = null
    setToast(null)
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-[min(360px,calc(100vw-2.5rem))]">
        {toast && (() => {
          const Icon = ICONS[toast.kind]
          return (
            <div
              key={toast.id}
              className={`register-card border-l-2 ${STYLES[toast.kind]} flex items-start gap-2.5 px-4 py-3 animate-in`}
              role="status"
            >
              <Icon size={18} className="mt-0.5 shrink-0" />
              <p className="text-sm text-ink flex-1">{toast.message}</p>
              <button onClick={dismiss} className="text-ink/40 hover:text-ink/70">
                <X size={15} />
              </button>
            </div>
          )
        })()}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

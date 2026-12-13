import type { ReactNode } from 'react'
import clsx from 'clsx'

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx('register-card p-5', className)}>{children}</div>
}

export function CardHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <h3 className="font-serif text-lg text-ink">{title}</h3>
        {description && <p className="text-sm text-ink/55 mt-0.5">{description}</p>}
      </div>
      {action}
    </div>
  )
}

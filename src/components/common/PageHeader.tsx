import type { ReactNode } from 'react'

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-6 pb-5 border-b border-ink/10">
      <div>
        <h1 className="font-serif text-2xl text-ink">{title}</h1>
        {description && <p className="text-sm text-ink/55 mt-1">{description}</p>}
      </div>
      {action}
    </div>
  )
}

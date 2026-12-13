import type { LucideIcon } from 'lucide-react'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="h-11 w-11 rounded-full bg-vault/8 flex items-center justify-center mb-4">
        <Icon size={20} className="text-vault/60" />
      </div>
      <h3 className="font-serif text-base text-ink mb-1">{title}</h3>
      <p className="text-sm text-ink/55 max-w-sm mb-4">{description}</p>
      {action}
    </div>
  )
}

import type { LucideIcon } from 'lucide-react'

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="register-card p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="label-eyebrow">{label}</span>
        <Icon size={16} className="text-vault/50" />
      </div>
      <p className="font-serif text-2xl text-ink">{value}</p>
      {hint && <p className="text-xs text-ink/45 mt-1">{hint}</p>}
    </div>
  )
}

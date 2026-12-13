import { Moon, Sun } from 'lucide-react'
import clsx from 'clsx'
import { useTheme } from '@/context/ThemeContext'

export function ThemeToggle({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'light' ? 'dark' : 'light'
  const Icon = nextTheme === 'dark' ? Moon : Sun

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={clsx('btn-secondary', className)}
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === 'dark'}
      title={`Switch to ${nextTheme} mode`}
    >
      <Icon size={16} />
      {!compact && <span>{nextTheme === 'dark' ? 'Dark mode' : 'Light mode'}</span>}
    </button>
  )
}

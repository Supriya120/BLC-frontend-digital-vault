import { Link, NavLink, Outlet } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { ThemeToggle } from '@/components/common/ThemeToggle'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/features', label: 'Features' },
  { to: '/contact', label: 'Contact' },
]

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-parchment">
      <header className="border-b border-ink/10 sticky top-0 bg-parchment/95 backdrop-blur-sm z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <ShieldCheck size={20} className="text-vault" />
            <span className="font-serif text-lg text-ink hidden sm:inline">Digital Inheritance Vault</span>
            <span className="font-serif text-lg text-ink sm:hidden">DIV</span>
          </Link>
          <div className="flex items-center gap-4 sm:gap-6">
            <nav className="flex items-center gap-3 sm:gap-6">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive }) =>
                    `text-sm whitespace-nowrap ${isActive ? 'text-ink font-medium' : 'text-ink/60 hover:text-ink'}`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-3 border-l border-ink/10 pl-4 sm:pl-6">
              <Link to="/login" className="text-sm text-ink/70 hover:text-ink whitespace-nowrap">
                Log in
              </Link>
              <Link to="/register" className="btn-primary !py-2 !px-4 text-sm whitespace-nowrap">
                Get started
              </Link>
              <ThemeToggle compact className="!px-2 !py-2" />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-ink/10 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-center gap-4 text-center text-sm text-ink/50">
          <p>© {new Date().getFullYear()} Digital Inheritance Vault. Every record, accounted for.</p>
        </div>
      </footer>
    </div>
  )
}

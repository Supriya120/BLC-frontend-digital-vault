import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ShieldCheck, LayoutDashboard, Vault, KeyRound, Users, Bell,
  Activity, UserCircle, Settings, LogOut, Menu, FileCheck2, FolderLock,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import clsx from 'clsx'

const userNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/vault', label: 'My Vault', icon: Vault },
  { to: '/password-vault', label: 'Password Vault', icon: KeyRound },
  { to: '/nominee', label: 'Nominee', icon: Users },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/activity', label: 'Activity', icon: Activity },
]

const nomineeNav = [
  { to: '/nominee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/nominee/inheritance', label: 'Inheritance Status', icon: FileCheck2 },
  { to: '/nominee/documents', label: 'Documents', icon: FolderLock },
  { to: '/nominee/profile', label: 'Profile', icon: UserCircle },
]

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const nav = user?.role === 'NOMINEE' ? nomineeNav : userNav
  const bottomLinks =
    user?.role === 'NOMINEE'
      ? []
      : [
          { to: '/profile', label: 'Profile', icon: UserCircle },
          { to: '/settings', label: 'Settings', icon: Settings },
        ]

  const Sidebar = (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-5 h-16 border-b border-ink/10 shrink-0">
        <ShieldCheck size={20} className="text-vault" />
        <span className="font-serif text-base text-ink leading-tight">Digital Inheritance Vault</span>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-sm transition-colors',
                isActive ? 'bg-vault text-parchment font-medium' : 'text-ink/70 hover:bg-ink/5 hover:text-ink'
              )
            }
          >
            <item.icon size={16} className="shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
        {bottomLinks.length > 0 && (
          <>
            <div className="h-px bg-ink/10 my-3" />
            {bottomLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-sm transition-colors',
                    isActive ? 'bg-vault text-parchment font-medium' : 'text-ink/70 hover:bg-ink/5 hover:text-ink'
                  )
                }
              >
                <item.icon size={16} className="shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>
      <div className="p-3 border-t border-ink/10 shrink-0">
        <div className="flex items-center gap-2 px-2">
          <div className="h-8 w-8 rounded-full bg-vault/10 text-vault flex items-center justify-center text-xs font-medium shrink-0">
            {user?.name?.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-ink font-medium truncate">{user?.name}</p>
            <p className="text-xs text-ink/45 truncate">{user?.email}</p>
          </div>
          <button
            onClick={() => setLogoutConfirmOpen(true)}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-sm text-xs text-ink/60 hover:bg-ink/5 hover:text-ink shrink-0"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={15} />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-parchment flex">
      <aside className="hidden lg:block w-64 border-r border-ink/10 fixed inset-y-0 bg-parchment">{Sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-parchment border-r border-ink/10">{Sidebar}</aside>
        </div>
      )}

      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <header className="h-14 border-b border-ink/10 flex items-center justify-between px-4 sticky top-0 bg-parchment z-30">
          <button onClick={() => setMobileOpen(true)} className="text-ink/70 lg:hidden" aria-label="Open navigation menu">
            <Menu size={20} />
          </button>
          <span className="font-serif text-ink text-sm">Digital Inheritance Vault</span>
          <ThemeToggle compact className="!px-2 !py-2" />
        </header>
        <main className="flex-1 p-5 lg:p-8 max-w-6xl w-full">
          <Outlet />
        </main>
      </div>
      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={async () => {
          setLoggingOut(true)
          try {
            await logout()
            setLogoutConfirmOpen(false)
            navigate('/login')
          } finally {
            setLoggingOut(false)
          }
        }}
        title="Log out"
        description="Are you sure you want to log out of Digital Inheritance Vault?"
        confirmLabel="Log out"
        danger
        isSubmitting={loggingOut}
      />
    </div>
  )
}

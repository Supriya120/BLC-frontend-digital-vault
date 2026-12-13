import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

const roleHome: Record<string, string> = {
  ADMIN: '/admin/dashboard',
  USER: '/dashboard',
  NOMINEE: '/nominee/dashboard',
}

export default function Forbidden() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen flex items-center justify-center bg-parchment px-6">
      <div className="text-center max-w-sm">
        <ShieldAlert size={28} className="text-rejected/60 mx-auto mb-4" />
        <h1 className="font-serif text-2xl text-ink mb-2">403 — Access denied</h1>
        <p className="text-sm text-ink/55 mb-6">
          You don't have permission to view that page. This is enforced by the server, not just this screen.
        </p>
        <Link to={user ? (roleHome[user.role] ?? '/') : '/login'} className="btn-primary">
          Back to safety
        </Link>
      </div>
    </div>
  )
}

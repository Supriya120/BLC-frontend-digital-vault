import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import type { Role } from '@/types'

interface RoleRouteProps {
  allow: Role[]
}

// Client-side convenience matching the backend's authorizeRole middleware.
// If a user without the right role reaches an endpoint anyway (stale tab,
// tampered client), the backend still returns 403 — this only shapes the UI.
export function RoleRoute({ allow }: RoleRouteProps) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) return <Navigate to="/403" replace />

  return <Outlet />
}

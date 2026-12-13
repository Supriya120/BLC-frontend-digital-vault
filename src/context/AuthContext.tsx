import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '@/api/authApi'
import type { User } from '@/types'
import { useToast } from './ToastContext'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string, phone: string) => Promise<User>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()
  const { showToast } = useToast()

  const loadUser = async () => {
    try {
      const me = await authApi.me()
      setUser(me)
    } catch {
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUser()

    // Backend is the real gate; this only reacts once the server has
    // already declared the refresh token invalid.
    const onExpired = () => {
      setUser(null)
      showToast('Your session has expired. Please log in again.', 'info')
      if (location.pathname !== '/') navigate('/login')
    }
    window.addEventListener('auth:session-expired', onExpired)
    return () => window.removeEventListener('auth:session-expired', onExpired)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const login = async (email: string, password: string) => {
    const loggedInUser = await authApi.login({ email, password })
    setUser(loggedInUser)
    return loggedInUser
  }

  const register = async (name: string, email: string, password: string, phone: string) => {
    const newUser = await authApi.register({ name, email, password, phone })
    setUser(newUser)
    return newUser
  }

  const logout = async () => {
    await authApi.logout()
    setUser(null)
    navigate('/login')
  }

  const refreshUser = async () => {
    const me = await authApi.me()
    setUser(me)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

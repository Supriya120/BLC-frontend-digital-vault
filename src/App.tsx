import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from '@/context/ToastContext'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { RoleRoute } from '@/routes/RoleRoute'

import { PublicLayout } from '@/layouts/PublicLayout'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { AdminLayout } from '@/layouts/AdminLayout'

import Landing from '@/pages/public/Landing'
import About from '@/pages/public/About'
import Features from '@/pages/public/Features'
import Contact from '@/pages/public/Contact'
import Login from '@/pages/public/Login'
import Register from '@/pages/public/Register'
import ForgotPassword from '@/pages/public/ForgotPassword'
import ResetPassword from '@/pages/public/ResetPassword'

import UserDashboard from '@/pages/user/Dashboard'
import Vault from '@/pages/user/Vault'
import PasswordVault from '@/pages/user/PasswordVault'
import NomineePage from '@/pages/user/Nominee'
import Notifications from '@/pages/user/Notifications'
import Activity from '@/pages/user/Activity'
import Profile from '@/pages/user/Profile'
import Settings from '@/pages/user/Settings'

import NomineeDashboard from '@/pages/nominee/Dashboard'
import NomineeInheritance from '@/pages/nominee/Inheritance'
import NomineeDocuments from '@/pages/nominee/Documents'
import NomineeProfile from '@/pages/nominee/Profile'

import AdminDashboard from '@/pages/admin/Dashboard'
import AdminUsers from '@/pages/admin/Users'
import AdminUserDetail from '@/pages/admin/UserDetail'
import AdminVerifications from '@/pages/admin/Verifications'
import AdminVerificationDetail from '@/pages/admin/VerificationDetail'
import AdminNominees from '@/pages/admin/Nominees'
import AdminAuditLogs from '@/pages/admin/AuditLogs'
import AdminSettings from '@/pages/admin/Settings'
import AdminContactMessages from '@/pages/admin/ContactMessages'

import NotFound from '@/pages/NotFound'
import Forbidden from '@/pages/Forbidden'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 15_000 },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <ToastProvider>
            <AuthProvider>
              <Routes>
              {/* Public marketing + auth pages */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Landing />} />
                <Route path="/about" element={<About />} />
                <Route path="/features" element={<Features />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
              </Route>

              {/* Authenticated area — ProtectedRoute + RoleRoute are UX
                  conveniences only; the backend re-checks role, ownership,
                  and the nominee access matrix on every request. */}
              <Route element={<ProtectedRoute />}>
                <Route element={<RoleRoute allow={['USER']} />}>
                  <Route element={<DashboardLayout />}>
                    <Route path="/dashboard" element={<UserDashboard />} />
                    <Route path="/vault" element={<Vault />} />
                    <Route path="/password-vault" element={<PasswordVault />} />
                    <Route path="/nominee" element={<NomineePage />} />
                    <Route path="/notifications" element={<Notifications />} />
                    <Route path="/activity" element={<Activity />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/settings" element={<Settings />} />
                  </Route>
                </Route>

                <Route element={<RoleRoute allow={['NOMINEE']} />}>
                  <Route element={<DashboardLayout />}>
                    <Route path="/nominee/dashboard" element={<NomineeDashboard />} />
                    <Route path="/nominee/inheritance" element={<NomineeInheritance />} />
                    <Route path="/nominee/documents" element={<NomineeDocuments />} />
                    <Route path="/nominee/profile" element={<NomineeProfile />} />
                  </Route>
                </Route>

                <Route element={<RoleRoute allow={['ADMIN']} />}>
                  <Route element={<AdminLayout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<AdminUsers />} />
                    <Route path="/admin/users/:id" element={<AdminUserDetail />} />
                    <Route path="/admin/verifications" element={<AdminVerifications />} />
                    <Route path="/admin/verifications/:id" element={<AdminVerificationDetail />} />
                    <Route path="/admin/nominees" element={<AdminNominees />} />
                    <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
                    <Route path="/admin/contact-messages" element={<AdminContactMessages />} />
                    <Route path="/admin/settings" element={<AdminSettings />} />
                  </Route>
                </Route>
              </Route>

              <Route path="/403" element={<Forbidden />} />
              <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthProvider>
          </ToastProvider>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

import { ProtectedRouteNotice } from '@/components/auth/ProtectedRouteNotice'
import { SessionRestore } from '@/components/auth/SessionRestore'
import { AuthAPI } from '@/lib/api/auth.api'
import { hasMinRole } from '@/lib/utils/access-control'

interface AdminPagesLayoutProps {
  children: React.ReactNode
}

export default async function Layout({ children }: AdminPagesLayoutProps) {
  const authState = await AuthAPI.getAuthState()

  if (!authState.isAuthenticated) {
    return <SessionRestore />
  }

  if (!hasMinRole(authState.user?.role, 'admin')) {
    return <ProtectedRouteNotice requiredRole="admin" currentUserRole={authState.user?.role} />
  }

  return (
    <div className="mx-auto w-full overflow-x-hidden bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <main className="min-w-0">{children}</main>
    </div>
  )
}

import { AdminEmailsDemoBanner } from '@/components/admin/emails/admin-emails-demo-banner'
import { EmailsManagementClient } from '@/components/admin/emails/emails-management-client'
import { ProtectedRouteNotice } from '@/components/auth'
import { SessionRestore } from '@/components/auth/SessionRestore'
import { AuthAPI } from '@/lib/api/auth.api'
import { hasMinRole } from '@/lib/utils/access-control'
import type { ReactNode } from 'react'

/**
 * Emails area layout.
 *
 * Putting the client shell in a layout makes it persistent across
 * `/admin/emails` and `/admin/emails/[emailId]` navigations, preventing list
 * reload/remount flicker.
 */
export default async function AdminEmailsLayout({ children }: { children: ReactNode }) {
  const authState = await AuthAPI.getAuthState()

  if (!authState.isAuthenticated) {
    return <SessionRestore />
  }

  if (!hasMinRole(authState.user?.role, 'super-admin')) {
    return <ProtectedRouteNotice requiredRole="super-admin" currentUserRole={authState.user?.role} />
  }

  return (
    <>
      <AdminEmailsDemoBanner />
      <EmailsManagementClient />
      {children}
    </>
  )
}

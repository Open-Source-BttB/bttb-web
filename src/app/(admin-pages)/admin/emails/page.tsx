import { EmailsManagementClient } from '@/components/admin/emails/emails-management-client'
import { ProtectedRouteNotice } from '@/components/auth'
import { SessionRestore } from '@/components/auth/SessionRestore'
import { AuthAPI } from '@/lib/api/auth.api'
import { hasMinRole } from '@/lib/utils/access-control'

/**
 * Emails Management page. Super-admin and above only.
 */
export default async function AdminEmailsPage() {
	const authState = await AuthAPI.getAuthState()

	if (!authState.isAuthenticated) {
		return <SessionRestore />
	}

	if (!hasMinRole(authState.user?.role, 'super-admin')) {
		return <ProtectedRouteNotice requiredRole="super-admin" currentUserRole={authState.user?.role} />
	}

	return <EmailsManagementClient />
}

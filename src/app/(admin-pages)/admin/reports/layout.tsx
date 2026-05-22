import { ProtectedRouteNotice } from '@/components/auth'
import { SessionRestore } from '@/components/auth/SessionRestore'
import { AuthAPI } from '@/lib/api/auth.api'
import { hasMinRole } from '@/lib/utils/access-control'
import type { ReactNode } from 'react'

export default async function AdminReportsLayout({ children }: { children: ReactNode }) {
	const authState = await AuthAPI.getAuthState()

	if (!authState.isAuthenticated) {
		return <SessionRestore />
	}

	if (!hasMinRole(authState.user?.role, 'super-admin')) {
		return <ProtectedRouteNotice requiredRole="super-admin" currentUserRole={authState.user?.role} />
	}

	return <>{children}</>
}

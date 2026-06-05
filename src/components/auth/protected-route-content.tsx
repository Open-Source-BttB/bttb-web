'use client'

import { isPublicRoute } from '@/lib/public-routes'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks'
import { AuthPageLoadingShell } from './auth-page-loading-shell'

interface ProtectedRouteContentProps {
	children: React.ReactNode
}

/**
 * Hides protected page content until the user is authenticated.
 * Public routes (login, landing, /try, etc.) always render children.
 */
export function ProtectedRouteContent({ children }: ProtectedRouteContentProps) {
	const pathname = usePathname()
	const { isAuthenticated } = useAuth()
	const isPublic = isPublicRoute(pathname)

	if (!isPublic && !isAuthenticated) {
		return <AuthPageLoadingShell />
	}

	return <>{children}</>
}

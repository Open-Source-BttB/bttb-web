import { SiteConfigView } from '@/components/admin/site-config-view'
import { ProtectedRouteNotice } from '@/components/auth'
import { SessionRestore } from '@/components/auth/SessionRestore'
import { site, siteId } from '@/config/sites'
import { AuthAPI } from '@/lib/api/auth.api'
import { hasMinRole } from '@/lib/utils/access-control'

/**
 * Site configuration (read-only). Super-admin only.
 * Displays all values from config/sites for the current site (bttb, rallysite, or local).
 * New keys added in site config files are picked up automatically.
 */
export default async function AdminSiteConfigPage() {
	const authState = await AuthAPI.getAuthState()

	if (!authState.isAuthenticated) {
		return <SessionRestore />
	}

	if (!hasMinRole(authState.user?.role, 'super-admin')) {
		return (
			<ProtectedRouteNotice
				requiredRole="super-admin"
				currentUserRole={authState.user?.role}
			/>
		)
	}

	return <SiteConfigView site={site} siteId={siteId} />
}

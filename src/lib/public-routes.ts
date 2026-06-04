/** Routes accessible without authentication. */
export const PUBLIC_ROUTES = ['/', '/verify', '/confirmation', '/try', '/login'] as const

export function isPublicRoute(pathname: string | null | undefined): boolean {
	if (!pathname) return false
	return (PUBLIC_ROUTES as readonly string[]).includes(pathname)
}

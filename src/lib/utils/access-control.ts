import { site } from '@/config/sites'

/**
 * Role hierarchy and access control utilities
 */

export type UserRole = 'developer' | 'super-admin' | 'admin' | 'user'

/**
 * Role priority map - higher numbers = more permissions
 */
export const ROLE_PRIORITIES: Record<UserRole, number> = {
  developer: 4,
  'super-admin': 3,
  admin: 2,
  user: 1,
}

/**
 * Default role when none is specified
 */
export const DEFAULT_ROLE: UserRole = 'user'

/**
 * Check if a user has at least the minimum required role
 */
export function hasMinRole(userRole: UserRole | undefined | null, minRole: UserRole): boolean {
  const role = userRole || DEFAULT_ROLE
  return ROLE_PRIORITIES[role] >= ROLE_PRIORITIES[minRole]
}

/**
 * Get the effective role, defaulting to 'user' if undefined/null
 */
export function normalizeRole(role: string | undefined | null): UserRole {
  if (!role || !(role in ROLE_PRIORITIES)) {
    return DEFAULT_ROLE
  }
  return role as UserRole
}

/**
 * Check if user is an admin (admin, super-admin, or developer)
 */
export function isAdminRole(role: UserRole | undefined | null): boolean {
  return hasMinRole(role, 'admin')
}

/**
 * Whether the user can see the Stock Agents category, breadcrumb link, and route.
 * When site.stockAgentsVisibleToNormalUsers is false, only admin and above can.
 */
export function canAccessStockAgents(role: UserRole | undefined | null): boolean {
  const visibleToNormal = site.stockAgentsVisibleToNormalUsers ?? true
  return visibleToNormal || hasMinRole(role, 'admin')
}

/**
 * Check if the provided userId is the owner of the resource.
 * Returns true if userId matches the ownerId.
 *
 * @param userId - ID of the current user
 * @param ownerId - ID of the resource owner
 */
export function isOwner(
  userId: string | number | undefined | null,
  ownerId: string | number | undefined | null
): boolean {
  if (!userId || !ownerId) return false
  return String(userId) === String(ownerId)
}

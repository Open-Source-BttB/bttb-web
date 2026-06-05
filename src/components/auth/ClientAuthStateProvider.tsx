'use client'

import { AuthAPI } from '@/api/auth.api'
import { isPublicRoute } from '@/lib/public-routes'
import { hasMinRole, isOwner, UserRole as UserRoleType } from '@/lib/utils/access-control'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import AuthContextProvider, { AuthContextType } from './AuthContext'
import { ProtectedRouteContent } from './protected-route-content'
import { SessionRestore } from './SessionRestore'
import { AuthState, User } from './types'

export default function ClientAuthStateProvider({
  children,
  authState: authStateFromServer,
}: {
  children: React.ReactNode
  authState: AuthState
}) {
  const pathname = usePathname()
  const isPublic = isPublicRoute(pathname)

  const [unauthorized, setUnauthorized] = useState(authStateFromServer.unauthorized)
  const [user, setUser] = useState(authStateFromServer.user)
  const [isAuthenticated, setIsAuthenticated] = useState(authStateFromServer.isAuthenticated)
  const [isAdmin, setIsAdmin] = useState(authStateFromServer.isAdmin)

  // Define doSetUser with useCallback to maintain reference stability
  const doSetUser = useCallback((newUser: User | null) => {

    setUser(newUser)
    setIsAuthenticated(!!newUser)
    setIsAdmin(!!newUser?.role && hasMinRole(newUser.role, 'admin'))
    setUnauthorized(!newUser)
  }, [])

  const contextValue: AuthContextType = {
    user,
    isAuthenticated,
    isAdmin,
    hasMinRole: (minRole: UserRoleType) => hasMinRole(user?.role, minRole),
    isOwner: (ownerId: string | number | undefined | null) => isOwner(user?.id, ownerId),
    isOwnerOrHasMinRole: (ownerId: string | number | undefined | null, minRole: UserRoleType) =>
      isOwner(user?.id, ownerId) || hasMinRole(user?.role, minRole),
    setUser: doSetUser,
    login: async (email: string) => {
      return await AuthAPI.requestMagicLink(email)
    },
    logout: async () => {
      await AuthAPI.logout()
      doSetUser(null)
    },
  }

  useEffect(() => {
    setUnauthorized(authStateFromServer.unauthorized)
    setUser(authStateFromServer.user)
    setIsAuthenticated(authStateFromServer.isAuthenticated)
    setIsAdmin(authStateFromServer.isAdmin)
  }, [authStateFromServer])

  // Render SessionRestore only if we have a doSetUser function and are unauthorized
  return (
    <>
      {unauthorized && !isPublic && <SessionRestore doSetUser={doSetUser} />}
      <AuthContextProvider value={contextValue}>
        <ProtectedRouteContent>{children}</ProtectedRouteContent>
      </AuthContextProvider>
    </>
  )
}


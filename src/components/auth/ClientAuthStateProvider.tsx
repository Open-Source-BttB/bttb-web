'use client'

import { AuthAPI } from '@/api/auth.api'
import { useCallback, useState } from 'react'
import AuthContextProvider, { AuthContextType } from './AuthContext'
import { SessionRestore } from './SessionRestore'
import { AuthState, User } from './types'

export default function ClientAuthStateProvider({
  children,
  authState: authStateFromServer,
}: {
  children: React.ReactNode
  authState: AuthState
}) {
  const [unauthorized, setUnauthorized] = useState(authStateFromServer.unauthorized)
  const [user, setUser] = useState(authStateFromServer.user)
  const [isAuthenticated, setIsAuthenticated] = useState(authStateFromServer.isAuthenticated)
  const [isAdmin, setIsAdmin] = useState(authStateFromServer.isAdmin)

  // Define doSetUser with useCallback to maintain reference stability
  const doSetUser = useCallback((newUser: User | null) => {
    console.log('doSetUser called with:', newUser)
    setUser(newUser)
    setIsAuthenticated(!!newUser)
    setIsAdmin(!!newUser?.role.is_admin)
    setUnauthorized(!newUser)
  }, [])

  const contextValue: AuthContextType = {
    user,
    isAuthenticated,
    isAdmin,
    setUser: doSetUser,
    login: async (email: string) => {
      return await AuthAPI.requestMagicLink(email)
    },
    logout: async () => {
      await AuthAPI.logout()
      doSetUser(null)
    },
  }

  // Render SessionRestore only if we have a doSetUser function and are unauthorized
  return (
    <>
      {unauthorized && <SessionRestore doSetUser={doSetUser} />}
      <AuthContextProvider value={contextValue}>{children}</AuthContextProvider>
    </>
  )
}

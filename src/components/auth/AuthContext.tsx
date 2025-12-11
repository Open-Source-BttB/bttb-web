'use client'

import { UserRole } from '@/lib/utils/access-control'
import { createContext } from 'react'
import { HasMinRoleFn, User } from './types'

export interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
  hasMinRole: HasMinRoleFn
  isOwner: (ownerId: string | number | undefined | null) => boolean
  isOwnerOrHasMinRole: (ownerId: string | number | undefined | null, minRole: UserRole) => boolean
  setUser: (user: User | null) => void
  login: (email: string) => Promise<{ success: boolean; message: string }>
  logout: () => Promise<void>
}

// Create a context for the user data
export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isAdmin: false,
  hasMinRole: () => false,
  isOwner: () => false,
  isOwnerOrHasMinRole: () => false,
  setUser: () => {},
  login: async (email: string) => ({
    success: false,
    message: 'Not implemented',
  }),
  logout: async () => {},
})

const AuthContextProvider = AuthContext.Provider
export default AuthContextProvider

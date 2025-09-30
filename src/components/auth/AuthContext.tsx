'use client'

import { createContext, useContext } from 'react'
import { User } from './types'

export interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
  setUser: (user: User | null) => void
  login: (email: string) => Promise<{ success: boolean; message: string }>
  logout: () => Promise<void>
}

// Create a context for the user data
export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isAdmin: false,
  setUser: () => {},
  login: async (email: string) => ({
    success: false,
    message: 'Not implemented',
  }),
  logout: async () => {},
})

// Custom hook to use auth context
export function useAuth() {
  return useContext(AuthContext)
}

const AuthContextProvider = AuthContext.Provider
export default AuthContextProvider

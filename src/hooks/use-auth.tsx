import { AuthContext } from '@/auth'
import { useContext } from 'react'

export function useAuth() {
  return useContext(AuthContext)
}

import { AuthAPI } from '@/api/auth.api'
import ClientAuthStateProvider from './ClientAuthStateProvider'

export default async function AuthProvider({ children }: { children: React.ReactNode }) {
  const authState = await AuthAPI.getAuthState()

  return <ClientAuthStateProvider authState={authState}>{children}</ClientAuthStateProvider>
}

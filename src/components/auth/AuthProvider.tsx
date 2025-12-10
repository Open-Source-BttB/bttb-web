import { AuthAPI } from '@/api/auth.api'
import ClientAuthStateProvider from './ClientAuthStateProvider'
import { SessionRestore } from './SessionRestore'

export default async function AuthProvider({ children }: { children: React.ReactNode }) {
  const authState = await AuthAPI.getAuthState()

  if (!authState.isAuthenticated) {
    return (
      <>
        <SessionRestore />
        <ClientAuthStateProvider authState={authState}>{children}</ClientAuthStateProvider>
      </>
    )
  }

  return <ClientAuthStateProvider authState={authState}>{children}</ClientAuthStateProvider>
}

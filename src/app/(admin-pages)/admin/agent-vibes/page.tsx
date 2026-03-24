import { AgentVibesClient } from '@/components/admin/agent-audio/agent-vibes-client'
import { ProtectedRouteNotice } from '@/components/auth'
import { SessionRestore } from '@/components/auth/SessionRestore'
import { AuthAPI } from '@/lib/api/auth.api'
import { hasMinRole } from '@/lib/utils/access-control'

/**
 * Manage vibe templates (speech-style prompts). Super-admin and above only.
 */
export default async function AdminAgentVibesPage() {
  const authState = await AuthAPI.getAuthState()

  if (!authState.isAuthenticated) {
    return <SessionRestore />
  }

  if (!hasMinRole(authState.user?.role, 'super-admin')) {
    return <ProtectedRouteNotice requiredRole="super-admin" currentUserRole={authState.user?.role} />
  }

  return <AgentVibesClient />
}

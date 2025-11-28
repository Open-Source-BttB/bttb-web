import ModelSettings from '@/components/ai/ModelSettings'
import { AIModelConfig } from '@/components/ai/types'
import { ProtectedRouteNotice } from '@/components/auth'
import { SessionRestore } from '@/components/auth/SessionRestore'
import { RetryButton } from '@/components/RetryButton'
import { AIModelsAPI } from '@/lib/api/ai-models.api'
import { AuthAPI } from '@/lib/api/auth.api'
import { hasMinRole } from '@/lib/utils/access-control'
import { AxiosError } from 'axios'

export default async function PlatformAgentModelPage() {
  const authState = await AuthAPI.getAuthState()

  if (!authState.isAuthenticated) {
    return <SessionRestore />
  }

  if (!hasMinRole(authState.user?.role, 'super-admin')) {
    return <ProtectedRouteNotice requiredRole="super-admin" currentUserRole={authState.user?.role} />
  }

  let aiModelConfig: AIModelConfig | null = null
  let unauthorized = false

  try {
    aiModelConfig = await AIModelsAPI.getPlatformDefaultModelConfig()
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load platform agent model'} />
    }
  }

  if (unauthorized) {
    return (
      <>
        <SessionRestore />
      </>
    )
  }

  if (!aiModelConfig) {
    return <div className="text-center text-slate-500 dark:text-slate-400">No platform agent model found</div>
  }

  return (
    <div className="mx-auto max-w-4xl p-2 md:p-4 lg:p-6">
      <ModelSettings aiModelConfig={aiModelConfig} />
    </div>
  )
}

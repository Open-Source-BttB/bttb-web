import AgentCategoryCard from '@/components/admin/agents/agent-category-card'
import { AuthPageLoadingShell } from '@/components/auth/auth-page-loading-shell'
import { AuthAPI } from '@/lib/api/auth.api'
import { canAccessStockAgents, normalizeRole } from '@/lib/utils/access-control'

export const metadata = {
  title: 'Agents',
}

export default async function AgentsLobbyPage() {
  const auth = await AuthAPI.getAuthState()

  if (!auth.isAuthenticated) {
    return <AuthPageLoadingShell />
  }

  const showStockCategory = canAccessStockAgents(normalizeRole(auth.user?.role))

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Agents</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Choose a category to browse agents.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {showStockCategory && (
          <AgentCategoryCard
            title="Stock Agents"
            description="Curated agents available by default."
            href="/agents/stock"
          />
        )}
        <AgentCategoryCard title="Your Agents" description="Agents you created or own." href="/agents/yours" />
        <AgentCategoryCard
          title="Marketplace"
          description="Discover agents from the community."
          href="/agents/marketplace"
        />
      </div>
    </div>
  )
}

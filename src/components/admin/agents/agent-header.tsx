import { STOCK_AGENTS_VISIBLE_TO_NORMAL_USERS } from '@/config/constants'
import { Agent } from '@/components/chat/types'
import Link from 'next/link'
import AgentSubnav from './agent-subnav'

interface RouteItem {
  key: string
  label: string
  href: string
}

export default function AgentHeader({
  agent,
  agentId,
  current,
  routes,
  showStockBreadcrumbLink,
}: {
  agent: Agent
  agentId: string
  current: string
  routes?: RouteItem[]
  /** When false, stock agents show "Your Agents" → /agents/yours instead of "Stock Agents" → /agents/stock. */
  showStockBreadcrumbLink?: boolean
}) {
  const effectiveShowStock = showStockBreadcrumbLink ?? STOCK_AGENTS_VISIBLE_TO_NORMAL_USERS
  const { typeLabel, typeHref } = (() => {
    if (agent.is_marketplace) {
      return { typeLabel: 'Marketplace Agents', typeHref: '/agents/marketplace' }
    }
    if (agent.is_stock && !effectiveShowStock) {
      return { typeLabel: 'Your Agents', typeHref: '/agents/yours' }
    }
    if (agent.is_stock) {
      return { typeLabel: 'Stock Agents', typeHref: '/agents/stock' }
    }
    return { typeLabel: 'Your Agents', typeHref: '/agents/yours' }
  })()

  return (
    <div className="px-4 pt-6">
      <nav className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/agents" className="hover:underline">
          Agents
        </Link>
        <span className="mx-2">/</span>
        <Link href={typeHref} className="hover:underline">
          {typeLabel}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900 dark:text-slate-200">{agent.name}</span>
      </nav>
      <div className="mt-3">
        <AgentSubnav agent={agent} agentId={agentId} current={current} routes={routes} />
      </div>
    </div>
  )
}

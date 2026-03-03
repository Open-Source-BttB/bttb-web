'use client'

import { STOCK_AGENTS_VISIBLE_TO_NORMAL_USERS } from '@/config/constants'
import { Agent } from '@/components/chat/types'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { ReactNode, useMemo } from 'react'

/** Fixed height for the header bar so it doesn't shift when Open Panels button appears/disappears. */
const CHAT_HEADER_HEIGHT = 'h-12'
interface ChatBreadcrumbsProps {
  agent: Agent
  conversationName?: string
  /** When false, stock agents show "Your Agents" → /agents/yours instead of "Stock Agents" → /agents/stock. */
  showStockBreadcrumbLink?: boolean
  rightActions?: ReactNode
}

export default function ChatBreadcrumbs({
  agent,
  conversationName,
  showStockBreadcrumbLink,
  rightActions,
}: ChatBreadcrumbsProps) {
  const effectiveShowStock =
    showStockBreadcrumbLink ?? STOCK_AGENTS_VISIBLE_TO_NORMAL_USERS

  const { typeLabel, typeHref } = useMemo(() => {
    if (agent.is_marketplace) return { typeLabel: 'Marketplace Agents', typeHref: '/agents/marketplace' }
    if (agent.is_stock && !effectiveShowStock) return { typeLabel: 'Your Agents', typeHref: '/agents/yours' }
    if (agent.is_stock) return { typeLabel: 'Stock Agents', typeHref: '/agents/stock' }
    return { typeLabel: 'Your Agents', typeHref: '/agents/yours' }
  }, [agent.is_marketplace, agent.is_stock, effectiveShowStock])

  const items = useMemo(
    () =>
      [
        { label: 'Agents', href: '/agents' },
        { label: typeLabel, href: typeHref },
        { label: agent.name, href: `/agents/${agent.id}/convos` },
        conversationName ? { label: conversationName, href: `/agents/${agent.id}/convos` } : null,
      ].filter(Boolean) as { label: string; href: string }[],
    [agent.id, agent.name, conversationName, typeHref, typeLabel]
  )

  const lastTwo = items.slice(Math.max(0, items.length - 2))

  return (
    <div
      className={`${CHAT_HEADER_HEIGHT} relative flex shrink-0 items-center border-b border-gray-200 bg-white px-4 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400`}
    >
      <div
        className="mx-auto flex h-full w-full max-w-4xl items-center justify-between gap-3 px-2"
      >
        {/* Mobile: only last two breadcrumbs */}
        <nav className="flex min-w-0 flex-1 items-center gap-2 py-1 sm:hidden">
          {lastTwo.map((item, index) => (
            <div key={`${item.href}-${index}`} className="flex items-center">
              {index > 0 && <ChevronRight className="mx-2 h-4 w-4 text-slate-400" />}
              {index === lastTwo.length - 1 ? (
                <span className="font-medium text-slate-900 dark:text-slate-100">{item.label}</span>
              ) : (
                <Link href={item.href} className="hover:text-slate-900 dark:hover:text-slate-100">
                  {item.label}
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Desktop/Tablet: full breadcrumbs */}
        <nav className="hidden min-w-0 flex-1 items-center gap-2 py-1 sm:flex">
          {items.map((item, index) => (
            <div key={`${item.href}-${index}`} className="flex items-center">
              {index > 0 && <ChevronRight className="mx-2 h-4 w-4 text-slate-400" />}
              {index === items.length - 1 ? (
                <span className="font-medium text-slate-900 dark:text-slate-100">{item.label}</span>
              ) : (
                <Link href={item.href} className="hover:text-slate-900 dark:hover:text-slate-100">
                  {item.label}
                </Link>
              )}
            </div>
          ))}
        </nav>
        {rightActions !== undefined ? (
          <div className="h-9 min-w-[2.25rem] shrink-0 sm:min-w-[8.5rem]">
            {rightActions}
          </div>
        ) : null}
      </div>
    </div>
  )
}

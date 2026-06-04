'use client'

import { site } from '@/config/sites'
import { useAuth } from '@/hooks'
import { MessageCircle } from 'lucide-react'
import Link from 'next/link'

export function TryAgentCta() {
  const { isAuthenticated } = useAuth()
  const cfg = site.publicAgent

  if (!cfg?.enabled || isAuthenticated) return null

  return (
    <div className="mx-auto mt-8 w-full max-w-xl">
      <Link
        href="/try"
        className="group flex items-center gap-4 rounded-xl border border-gray-200/50 bg-white/10 px-5 py-4 text-left shadow-sm backdrop-blur-sm transition-all hover:border-[var(--color-brand-300)] hover:shadow-md dark:border-slate-700/50 dark:bg-slate-800/10 dark:hover:border-[var(--color-brand-400)]"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand)] transition-colors group-hover:bg-[var(--color-brand-200)] dark:bg-[var(--color-brand-900)] dark:text-[var(--color-brand-300)]">
          <MessageCircle className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{cfg.cta.headline}</p>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 dark:text-slate-400">{cfg.cta.description}</p>
        </div>
        <span className="shrink-0 rounded-md bg-[var(--color-brand)] px-3 py-1.5 text-xs font-medium text-[var(--color-brand-foreground)] transition-colors group-hover:bg-[var(--color-brand-600)] dark:group-hover:bg-[var(--color-brand-400)]">
          {cfg.cta.buttonLabel}
        </span>
      </Link>
    </div>
  )
}

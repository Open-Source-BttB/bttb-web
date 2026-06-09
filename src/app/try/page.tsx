'use client'

import TrialLimitMessage from '@/components/chat/trial-limit-message'
import type { Agent } from '@/components/chat/types'
import PublicChatWithPanels from '@/components/public-chat/public-chat-with-panels'
import { site } from '@/config/sites'
import { useAuth } from '@/hooks'
import { PublicAPI, PublicTrialLimitError } from '@/lib/api/public.api'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function TryPage() {
  const cfg = site.publicAgent
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [agent, setAgent] = useState<Agent | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [trialLimitMessage, setTrialLimitMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/agents')
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    if (!cfg?.enabled || isAuthenticated) {
      setLoading(false)
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const a = await PublicAPI.getDemoAgent()
        if (!cancelled) setAgent(a)
      } catch (e) {
        if (!cancelled) {
          if (e instanceof PublicTrialLimitError) {
            setTrialLimitMessage(e.message)
          } else {
            setError(e instanceof Error ? e.message : 'Failed to load trial agent')
          }
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [cfg?.enabled, isAuthenticated])

  if (isAuthenticated) {
    return null
  }

  if (!cfg?.enabled) {
    return (
      <div className="h-app-content flex items-center justify-center bg-white dark:bg-slate-900">
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Public agent is not available for this site.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Go to home page
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="h-app-content flex items-center justify-center bg-white dark:bg-slate-900">
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading trial agent…</p>
      </div>
    )
  }

  if (trialLimitMessage) {
    return (
      <div className="h-app-content flex items-center justify-center bg-white p-6 dark:bg-slate-900">
        <div className="w-full max-w-md">
          <TrialLimitMessage text={trialLimitMessage} />
        </div>
      </div>
    )
  }

  if (error || !agent) {
    return (
      <div className="h-app-content flex items-center justify-center bg-white dark:bg-slate-900">
        <div className="text-center">
          <p className="text-sm text-red-600 dark:text-red-400">{error || 'Trial agent not found'}</p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Ensure the API has a demo agent configured for{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">GET /public/agent</code>.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Go to home page
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-page-shell h-app-content flex flex-col overflow-hidden max-lg:overscroll-none bg-white dark:bg-slate-900">
      <PublicChatWithPanels agent={agent} />
    </div>
  )
}

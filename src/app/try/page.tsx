'use client'

import TrialLimitMessage from '@/components/chat/trial-limit-message'
import PublicChatShell from '@/components/public-chat/public-chat-shell'
import type { Agent } from '@/components/chat/types'
import { site } from '@/config/sites'
import { PublicAPI, PublicTrialLimitError } from '@/lib/api/public.api'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function TryPage() {
	const cfg = site.publicAgent
	const [agent, setAgent] = useState<Agent | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [trialLimitMessage, setTrialLimitMessage] = useState<string | null>(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		if (!cfg?.enabled) {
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
						setError(
							e instanceof Error ? e.message : 'Failed to load trial agent',
						)
					}
				}
			} finally {
				if (!cancelled) setLoading(false)
			}
		})()
		return () => {
			cancelled = true
		}
	}, [cfg?.enabled])

	if (!cfg?.enabled) {
		return (
			<div className="flex h-[calc(100vh-60px)] items-center justify-center bg-white dark:bg-slate-900">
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
			<div className="flex h-[calc(100vh-60px)] items-center justify-center bg-white dark:bg-slate-900">
				<p className="text-sm text-slate-500 dark:text-slate-400">Loading trial agent…</p>
			</div>
		)
	}

	if (trialLimitMessage) {
		return (
			<div className="flex h-[calc(100vh-60px)] items-center justify-center bg-white p-6 dark:bg-slate-900">
				<div className="w-full max-w-md">
					<TrialLimitMessage text={trialLimitMessage} />
				</div>
			</div>
		)
	}

	if (error || !agent) {
		return (
			<div className="flex h-[calc(100vh-60px)] items-center justify-center bg-white dark:bg-slate-900">
				<div className="text-center">
					<p className="text-sm text-red-600 dark:text-red-400">
						{error || 'Trial agent not found'}
					</p>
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
		<div className="flex h-[calc(100vh-60px)] flex-col overflow-hidden bg-white dark:bg-slate-900">
			<div className="shrink-0 border-b border-gray-200 bg-slate-50 px-4 py-2 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
				You&apos;re chatting as a guest.{' '}
				<Link
					href="/"
					className="font-medium text-[var(--color-brand)] underline underline-offset-2 hover:text-[var(--color-brand-600)] dark:hover:text-[var(--color-brand-300)]"
				>
					Sign up for free
				</Link>{' '}
				to unlock the full experience.
			</div>

			<div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
				<PublicChatShell agent={agent} />
			</div>
		</div>
	)
}

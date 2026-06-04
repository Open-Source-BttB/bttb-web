'use client'

import type { Agent } from '@/components/chat/types'
import { site } from '@/config/sites'
import { isDemoAgent, matchesDemoAgentAlias } from '@/lib/demo-agent'
import { useEffect, useState } from 'react'

/**
 * Whether the open agent is the public demo assistant (alias or API id).
 */
export function useIsDemoAgent(agent: Pick<Agent, 'id' | 'alias'> | undefined): {
	isDemoAgent: boolean
	resolving: boolean
} {
	const aliasMatch = agent ? matchesDemoAgentAlias(agent) : false
	const [resolvedDemo, setResolvedDemo] = useState(aliasMatch)
	const [resolving, setResolving] = useState(
		!!agent?.id && !aliasMatch && !!site.publicAgent?.enabled,
	)

	useEffect(() => {
		if (!agent?.id) {
			setResolvedDemo(false)
			setResolving(false)
			return
		}
		if (matchesDemoAgentAlias(agent)) {
			setResolvedDemo(true)
			setResolving(false)
			return
		}
		let cancelled = false
		setResolving(true)
		void isDemoAgent(agent).then((value) => {
			if (!cancelled) {
				setResolvedDemo(value)
				setResolving(false)
			}
		})
		return () => {
			cancelled = true
		}
	}, [agent?.id, agent?.alias])

	return { isDemoAgent: resolvedDemo, resolving }
}

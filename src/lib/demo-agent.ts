import type { Agent } from '@/components/chat/types'
import { site } from '@/config/sites'
import { PublicAPI } from '@/lib/api/public.api'

let cachedDemoAgentId: string | null | undefined

export function clearDemoAgentIdCache(): void {
	cachedDemoAgentId = undefined
}

export async function fetchDemoAgentId(): Promise<string | null> {
	if (cachedDemoAgentId !== undefined) return cachedDemoAgentId
	if (!site.publicAgent?.enabled) {
		cachedDemoAgentId = null
		return null
	}
	try {
		const demo = await PublicAPI.getDemoAgent()
		cachedDemoAgentId = demo.id
		return demo.id
	} catch {
		cachedDemoAgentId = null
		return null
	}
}

/** True when agent alias matches site `publicAgent.demoAgentAlias`. */
export function matchesDemoAgentAlias(agent: Pick<Agent, 'alias'>): boolean {
	const configured = site.publicAgent?.demoAgentAlias?.trim()
	if (!configured) return false
	return (agent.alias?.trim() ?? '') === configured
}

/** Demo assistant used for anonymous `/try` — by alias or `GET /public/agent` id. */
export async function isDemoAgent(agent: Pick<Agent, 'id' | 'alias'>): Promise<boolean> {
	if (matchesDemoAgentAlias(agent)) return true
	const demoId = await fetchDemoAgentId()
	return demoId != null && agent.id === demoId
}

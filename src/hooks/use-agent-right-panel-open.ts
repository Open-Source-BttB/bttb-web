'use client'

import { useAuth } from '@/hooks'
import { UserAPI } from '@/lib/api/user.api'
import type { AgentRightPanelId } from '@/lib/agent-right-panel'
import { isAgentRightPanelId } from '@/lib/agent-right-panel'
import { getPreference } from '@/lib/user/preferences'
import { USER_PREFERENCE_KEYS } from '@/lib/user/preferences-keys'
import { useCallback, useEffect, useRef, useState } from 'react'

const KEY = USER_PREFERENCE_KEYS.agentRightPanelOpen
const DEBOUNCE_MS = 400

/**
 * Persisted open state and last-viewed panel for the agent right panel.
 * When closed the preference is removed; when open we store the panel id (personality, general,
 * intro, ai-model, voice-vibe, survey-monkey).
 * Saves to API with debounce to avoid rapid requests when opening/closing or switching tabs.
 */
export function useAgentRightPanelOpen(): [
	AgentRightPanelId | null,
	(panelIdOrNull: AgentRightPanelId | null) => void,
] {
	const { user, setUser } = useAuth()
	const [localState, setLocalState] = useState<AgentRightPanelId | null>(null)
	const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const pendingValueRef = useRef<AgentRightPanelId | null | 'delete'>(null)

	const panelState =
		user !== null
			? (() => {
					const raw = getPreference<string | null>(user, KEY, undefined)
					if (raw === undefined || raw === null) return null
					return isAgentRightPanelId(raw) ? raw : null
				})()
			: localState

	const flushSave = useCallback(() => {
		if (saveTimeoutRef.current) {
			clearTimeout(saveTimeoutRef.current)
			saveTimeoutRef.current = null
		}
		const pending = pendingValueRef.current
		pendingValueRef.current = null
		if (pending === null) return
		if (pending === 'delete') {
			UserAPI.deleteUserPreference(KEY).catch(() => {
				// Revert: refetch or leave as-is
			})
			return
		}
		UserAPI.upsertUserPreference(KEY, pending).catch(() => {})
	}, [])

	useEffect(() => {
		return () => {
			flushSave()
		}
	}, [flushSave])

	const setPanelState = useCallback(
		(panelIdOrNull: AgentRightPanelId | null) => {
			if (!user) {
				setLocalState(panelIdOrNull)
				return
			}
			const prefs = user.preferences ?? []
			if (panelIdOrNull === null) {
				setUser({
					...user,
					preferences: prefs.filter((p) => p.key !== KEY),
				})
				pendingValueRef.current = 'delete'
			} else {
				const rest = prefs.filter((p) => p.key !== KEY)
				setUser({
					...user,
					preferences: [...rest, { key: KEY, value: panelIdOrNull }],
				})
				pendingValueRef.current = panelIdOrNull
			}
			if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
			saveTimeoutRef.current = setTimeout(flushSave, DEBOUNCE_MS)
		},
		[user, setUser, flushSave]
	)

	return [panelState, setPanelState]
}

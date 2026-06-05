'use client'

import { AgentAudioProfileTab } from '@/components/admin/agent-audio'
import AgentPersonalityPanel from '@/components/admin/agents/agent-personality-panel'
import { Agent } from '@/components/chat/types'
import { useAuth, useIsDemoAgent } from '@/hooks'
import { Dialog, DialogTitle } from '@/ui-kit'
import { XMarkIcon } from '@heroicons/react/16/solid'
import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { AiModelSettingsTab } from './ai-model-settings-tab'
import { GeneralSettingsTab } from './general-settings-tab'
import { IntroSettingsTab } from './intro-settings-tab'
import { SurveyMonkeySettingsTab } from './survey-monkey-settings-tab'
import {
	AGENT_SETTINGS_TAB_OPTIONS,
	AgentSettingsTabId,
	GUEST_SESSION_SETTINGS_TAB_ID,
} from '@/lib/agent-settings-tabs'
import { GuestSessionSettingsTab } from './guest-session-settings-tab'

interface Props {
  agent?: Agent
  onClose: () => void
  onSaved?: (agent: Agent) => void
}

export default function AgentSettingsModal({ agent, onClose, onSaved }: Props) {
  const isNew = !agent?.id
  const { isOwnerOrHasMinRole } = useAuth()
  const { isDemoAgent: isDemoAssistant } = useIsDemoAgent(agent)
  const [activeTab, setActiveTab] = useState<AgentSettingsTabId>(() => (isNew ? 'general' : 'intro'))

  const canEditAgent = !isNew && isOwnerOrHasMinRole(agent?.creator_id, 'admin')
  const canEditIntro = !isNew && isOwnerOrHasMinRole(agent?.creator_id, 'super-admin')
  const showAiModelTab = !isNew
  const showVoiceVibeTab = !isNew
  const showSurveyMonkeyTab = !isNew

  const visibleTabs = AGENT_SETTINGS_TAB_OPTIONS.filter((tab) => {
    if (isNew) return tab.id === 'general'
    if (tab.id === GUEST_SESSION_SETTINGS_TAB_ID) return isDemoAssistant
    if (tab.id === 'ai-model') return showAiModelTab
    if (tab.id === 'voice-vibe') return showVoiceVibeTab
    if (tab.id === 'survey-monkey') return showSurveyMonkeyTab
    return true
  })

  useEffect(() => {
    if (!isDemoAssistant && activeTab === GUEST_SESSION_SETTINGS_TAB_ID) {
      setActiveTab('intro')
    }
  }, [isDemoAssistant, activeTab])

  const nextTabAfterGeneral = !isNew ? 'intro' : null
  const wasNewRef = useRef(isNew)

  useEffect(() => {
    if (isNew && (activeTab === 'intro' || activeTab === 'personality')) {
      setActiveTab('general')
    }
  }, [activeTab, isNew])

  useEffect(() => {
    const justCreated = wasNewRef.current && !isNew
    wasNewRef.current = isNew
    if (justCreated && nextTabAfterGeneral) {
      setActiveTab(nextTabAfterGeneral)
    }
  }, [isNew, nextTabAfterGeneral])

  return (
    <Dialog open onClose={onClose} size="4xl" noGutter transition={false}>
      <div className="flex h-[min(85vh,42rem)] flex-col sm:flex-row">
        <nav
          className="flex w-full shrink-0 flex-col border-b border-gray-200 bg-slate-50 sm:w-52 sm:border-r sm:border-b-0 dark:border-slate-700 dark:bg-slate-800"
          aria-label="Settings sections"
        >
          <DialogTitle className="border-b border-gray-200 px-4 py-3 text-lg font-semibold text-slate-900 dark:border-slate-700 dark:text-slate-100">
            {isNew ? 'Create agent' : 'Agent settings'}
          </DialogTitle>
          <div className="flex flex-col gap-0.5 p-2">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon
              const current = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={current ? 'true' : undefined}
                  className={clsx(
                    'relative flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm font-medium transition',
                    current
                      ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
                      : 'text-slate-700 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-700'
                  )}
                >
                  {current && (
                    <span
                      className="absolute top-1/2 left-0 h-6 w-0.5 -translate-y-1/2 rounded-r bg-indigo-600 dark:bg-indigo-400"
                      aria-hidden
                    />
                  )}
                  <Icon
                    className={clsx(
                      'h-5 w-5 shrink-0',
                      current ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
                    )}
                    aria-hidden
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </nav>

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-2 right-2 z-10 rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <XMarkIcon className="h-5 w-5" aria-hidden />
          </button>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-7 pr-3 sm:pr-4">
            {activeTab === 'general' && (
              <GeneralSettingsTab agent={agent} isNew={isNew} onClose={onClose} onSaved={onSaved} />
            )}
            {activeTab === 'intro' && agent && (
              <IntroSettingsTab
                agent={agent}
                onSaved={onSaved}
                readOnly={!canEditIntro}
                forceReadOnlyPreview={false}
                introPreviewChatAttached={false}
              />
            )}
            {activeTab === 'personality' && agent && <AgentPersonalityPanel agent={agent} />}
            {activeTab === 'ai-model' && showAiModelTab && agent && (
              <AiModelSettingsTab agent={agent} onClose={onClose} canEdit={canEditAgent} />
            )}
            {activeTab === 'voice-vibe' && showVoiceVibeTab && agent && (
              <AgentAudioProfileTab agent={agent} canEdit={canEditAgent} />
            )}
            {activeTab === 'survey-monkey' &&
              (agent?.id ? (
                <SurveyMonkeySettingsTab agentId={agent.id} onClose={onClose} readOnly={!canEditAgent} />
              ) : (
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Save the agent first to link a survey.
                  </p>
                </div>
              ))}
            {activeTab === 'guest-session' && isDemoAssistant && (
              <GuestSessionSettingsTab readOnly={!canEditIntro} />
            )}
          </div>
        </div>
      </div>
    </Dialog>
  )
}

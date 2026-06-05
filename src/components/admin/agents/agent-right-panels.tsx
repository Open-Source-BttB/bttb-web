'use client'

import { AgentAudioProfileTab } from '@/components/admin/agent-audio'
import { Agent } from '@/components/chat/types'
import { Listbox, ListboxLabel, ListboxOption } from '@/components/ui/catalyst/listbox'
import { useAuth, useIsDemoAgent } from '@/hooks'
import type { AgentRightPanelId } from '@/lib/agent-right-panel'
import { AGENT_SETTINGS_TAB_OPTIONS } from '@/lib/agent-settings-tabs'
import GuestTrialPanelBanner from '@/components/public-chat/guest-trial-panel-banner'
import { Plus, X } from 'lucide-react'
import Link from 'next/link'
import { ComponentType, useEffect, useMemo, useState } from 'react'
import AgentPersonalityPanel from './agent-personality-panel'
import { AiModelSettingsTab } from './settings/ai-model-settings-tab'
import { GeneralSettingsTab } from './settings/general-settings-tab'
import { IntroSettingsTab } from './settings/intro-settings-tab'
import { GuestSessionSettingsTab } from './settings/guest-session-settings-tab'
import { SurveyMonkeySettingsTab } from './settings/survey-monkey-settings-tab'
import {
  GUEST_SESSION_SETTINGS_TAB_ID,
  PUBLIC_GUEST_SETTINGS_TAB_IDS,
} from '@/lib/agent-settings-tabs'

type SectionOption = {
  id: AgentRightPanelId
  label: string
  icon: ComponentType<{
    className?: string
    'data-slot'?: string
    'aria-hidden'?: boolean
  }>
}

interface AgentRightPanelsProps {
  agent: Agent
  onClose: () => void
  onAgentSaved?: (agent: Agent) => void
  /** Initial tab to show (e.g. from persisted preference). */
  initialSection?: AgentRightPanelId
  /** Called when user switches tab so parent can persist last-viewed panel. */
  onSectionChange?: (sectionId: AgentRightPanelId) => void
  /** When true (e.g. chat conversation page), show New Thread in the panel header. */
  showNewThreadButton?: boolean
  /**
   * When true, Intro settings preview can send option prompts to the open chat
   * (`/c/[conversationId]`). False on agent hub (`/agents/[id]`) and modals.
   */
  introPreviewChatAttached?: boolean
  /**
   * Public guest trial chat: all tabs read-only, `/public/*` APIs, no guest-session tab.
   */
  guestView?: boolean
}

export default function AgentRightPanels({
  agent,
  onClose,
  onAgentSaved,
  initialSection = 'intro',
  onSectionChange,
  showNewThreadButton = false,
  introPreviewChatAttached = false,
  guestView = false,
}: AgentRightPanelsProps) {
  const { isOwnerOrHasMinRole } = useAuth()
  const { isDemoAgent: isDemoAssistant } = useIsDemoAgent(agent)
  const usePublicApi = guestView
  const [activeSection, setActiveSection] = useState<AgentRightPanelId>(initialSection)
  const [isBelowLg, setIsBelowLg] = useState(false)

  useEffect(() => {
    setActiveSection(initialSection)
  }, [initialSection])

  useEffect(() => {
    if (typeof window === 'undefined') return

    // Keep in sync with `SplitRightPanelLayout` which shows one panel at a time below `lg`.
    // Tailwind `lg` starts at 1024px by default.
    const mq = window.matchMedia('(max-width: 1023px)')

    const handleChange = () => setIsBelowLg(mq.matches)
    handleChange()

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleChange)
      return () => mq.removeEventListener('change', handleChange)
    }

    // Safari fallback
    mq.addListener(handleChange)
    return () => mq.removeListener(handleChange)
  }, [])

  const canEditAgent = guestView ? false : isOwnerOrHasMinRole(agent.creator_id, 'admin')
  const canEditIntro = guestView ? false : isOwnerOrHasMinRole(agent.creator_id, 'super-admin')

  const visibleSectionOptions = useMemo((): SectionOption[] => {
    return AGENT_SETTINGS_TAB_OPTIONS.filter((tab) => {
      if (guestView) {
        return (PUBLIC_GUEST_SETTINGS_TAB_IDS as readonly string[]).includes(tab.id)
      }
      return tab.id !== GUEST_SESSION_SETTINGS_TAB_ID || isDemoAssistant
    }).map((tab) => ({
      id: tab.id as AgentRightPanelId,
      label: tab.label,
      icon: tab.icon,
    }))
  }, [guestView, isDemoAssistant])

  useEffect(() => {
    if (
      !isDemoAssistant &&
      activeSection === GUEST_SESSION_SETTINGS_TAB_ID &&
      visibleSectionOptions.length > 0
    ) {
      setActiveSection(visibleSectionOptions[0].id)
    }
  }, [isDemoAssistant, activeSection, visibleSectionOptions])

  const activeOption = visibleSectionOptions.find((section) => section.id === activeSection) || visibleSectionOptions[0]

  function renderSection() {
    if (activeSection === 'personality') {
      return <AgentPersonalityPanel agent={agent} />
    }

    if (activeSection === 'general') {
      return (
        <GeneralSettingsTab
          agent={agent}
          isNew={false}
          onClose={onClose}
          onSaved={(savedAgent) => onAgentSaved?.(savedAgent)}
          readOnly={!canEditAgent}
        />
      )
    }

    if (activeSection === 'intro') {
      return (
        <IntroSettingsTab
          agent={agent}
          onSaved={(savedAgent) => onAgentSaved?.(savedAgent)}
          readOnly={!canEditIntro}
          forceReadOnlyPreview={false}
          introPreviewChatAttached={introPreviewChatAttached}
          onPreviewActionCommitted={() => {
            if (!introPreviewChatAttached) return
            if (isBelowLg) onClose()
          }}
        />
      )
    }

    if (activeSection === 'ai-model') {
      return (
        <AiModelSettingsTab
          agent={agent}
          onClose={onClose}
          canEdit={canEditAgent}
          usePublicApi={usePublicApi}
        />
      )
    }

    if (activeSection === 'voice-vibe') {
      return (
        <AgentAudioProfileTab
          agent={agent}
          canEdit={canEditAgent}
          usePublicApi={usePublicApi}
        />
      )
    }

    if (activeSection === 'guest-session') {
      return <GuestSessionSettingsTab readOnly={!canEditIntro} />
    }

    return (
      <SurveyMonkeySettingsTab
        agentId={agent.id}
        onClose={onClose}
        readOnly={!canEditAgent}
        usePublicApi={usePublicApi}
      />
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="shrink-0 px-4 py-4">
        <div className="mb-2 flex items-center gap-2">
          <div className="w-[11rem] flex-none sm:w-[12rem]">
            <Listbox<SectionOption>
              value={activeOption as any}
              onChange={(next) => {
                if (next) {
                  setActiveSection(next.id)
                  onSectionChange?.(next.id)
                }
              }}
              aria-label="Select panel section"
              placeholder="Select section"
              className="w-full [&>span]:min-h-9 [&>span]:py-[calc(--spacing(1.5)-1px)]"
            >
              {visibleSectionOptions.map((section) => (
                <ListboxOption key={section.id} value={section as any}>
                  <section.icon data-slot="icon" aria-hidden className="h-4 w-4" />
                  <ListboxLabel className="text-sm">{section.label}</ListboxLabel>
                </ListboxOption>
              ))}
            </Listbox>
          </div>
          {showNewThreadButton && !guestView && (
            <Link
              href="#"
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Thread</span>
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Panel"
            className="ml-auto inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Close Panel</span>
          </button>
        </div>
        <div className="relative mb-3 h-[1px] overflow-hidden bg-gray-200 dark:bg-gray-700" />
      </div>
      <div className="-mt-6 flex min-h-0 flex-1 flex-col overflow-hidden">
        {guestView ? (
          <div className="shrink-0 px-4 pb-3">
            <GuestTrialPanelBanner />
          </div>
        ) : null}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{renderSection()}</div>
      </div>
    </div>
  )
}

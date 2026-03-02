'use client'

import ConversationList from '@/components/chat/conversation-list'
import { Agent, ChatConversation, ChatFolder, FolderPathItem } from '@/components/chat/types'
import { Listbox, ListboxLabel, ListboxOption } from '@/components/ui/catalyst/listbox'
import { STOCK_AGENTS_VISIBLE_TO_NORMAL_USERS } from '@/config/constants'
import { useAuth } from '@/hooks'
import { ChartBarIcon, Cog6ToothIcon, CpuChipIcon, SparklesIcon } from '@heroicons/react/16/solid'
import { Settings, X } from 'lucide-react'
import Link from 'next/link'
import { ComponentType, useEffect, useMemo, useState } from 'react'
import AgentPersonalityPanel from './agent-personality-panel'
import { AiModelSettingsTab } from './settings/ai-model-settings-tab'
import { GeneralSettingsTab } from './settings/general-settings-tab'
import { SurveyMonkeySettingsTab } from './settings/survey-monkey-settings-tab'

type SettingsSection = 'personality' | 'general' | 'ai-model' | 'survey-monkey'

interface Props {
  agent: Agent
  agentId: string
  initialPath: FolderPathItem[]
  initialFolders: ChatFolder[]
  initialConversations: ChatConversation[]
  showStockBreadcrumbLink?: boolean
}

type SectionOption = {
  id: SettingsSection
  label: string
  icon: ComponentType<{ className?: string; 'data-slot'?: string; 'aria-hidden'?: boolean }>
}

const sectionOptions: SectionOption[] = [
  { id: 'personality', label: 'Personality', icon: SparklesIcon },
  { id: 'general', label: 'General', icon: Cog6ToothIcon },
  { id: 'ai-model', label: 'AI Model', icon: CpuChipIcon },
  { id: 'survey-monkey', label: 'Survey Monkey', icon: ChartBarIcon },
]

export default function AgentUnifiedView({
  agent,
  agentId,
  initialPath,
  initialFolders,
  initialConversations,
  showStockBreadcrumbLink,
}: Props) {
  const { isOwnerOrHasMinRole, hasMinRole } = useAuth()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<SettingsSection>('personality')
  const [currentAgent, setCurrentAgent] = useState(agent)

  const effectiveShowStock = showStockBreadcrumbLink ?? STOCK_AGENTS_VISIBLE_TO_NORMAL_USERS

  const canEditAgent = isOwnerOrHasMinRole(currentAgent.creator_id, 'admin')
  const showSurveyMonkeySection = hasMinRole('admin')

  const visibleSectionOptions = useMemo(
    () => sectionOptions.filter((s) => s.id !== 'survey-monkey' || showSurveyMonkeySection),
    [showSurveyMonkeySection]
  )

  useEffect(() => {
    if (activeSection === 'survey-monkey' && !showSurveyMonkeySection) {
      setActiveSection('personality')
    }
  }, [activeSection, showSurveyMonkeySection])

  const { typeLabel, typeHref } = useMemo(() => {
    if (currentAgent.is_marketplace) {
      return { typeLabel: 'Marketplace Agents', typeHref: '/agents/marketplace' }
    }
    if (currentAgent.is_stock && !effectiveShowStock) {
      return { typeLabel: 'Your Agents', typeHref: '/agents/yours' }
    }
    if (currentAgent.is_stock) {
      return { typeLabel: 'Stock Agents', typeHref: '/agents/stock' }
    }
    return { typeLabel: 'Your Agents', typeHref: '/agents/yours' }
  }, [currentAgent.is_marketplace, currentAgent.is_stock, effectiveShowStock])

  const activeOption = visibleSectionOptions.find((section) => section.id === activeSection) || visibleSectionOptions[0]

  function renderSection() {
    if (activeSection === 'personality') {
      return <AgentPersonalityPanel agent={currentAgent} />
    }

    if (activeSection === 'general') {
      return (
        <GeneralSettingsTab
          agent={currentAgent}
          isNew={false}
          onClose={() => setIsSettingsOpen(false)}
          onSaved={(savedAgent) => setCurrentAgent(savedAgent)}
          readOnly={!canEditAgent}
        />
      )
    }

    if (activeSection === 'ai-model') {
      return (
        <AiModelSettingsTab
          agent={currentAgent}
          onClose={() => setIsSettingsOpen(false)}
          canEdit={canEditAgent}
        />
      )
    }

    return <SurveyMonkeySettingsTab agentId={currentAgent.id} onClose={() => setIsSettingsOpen(false)} />
  }

  function renderSettingsToolbar() {
    return (
      <div className="px-4 py-4">
        <div className="mb-2 flex items-center gap-2">
          <div className="w-[11rem] flex-none sm:w-[12rem]">
            <Listbox<SectionOption>
              value={activeOption as any}
              onChange={(next) => {
                if (next) setActiveSection(next.id)
              }}
              aria-label="Select settings section"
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
          <button
            type="button"
            disabled
            className="inline-flex h-9 items-center rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-500 opacity-70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            + New Thread
          </button>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            aria-label="Close Panel"
            className="ml-auto inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Close Panel</span>
          </button>
        </div>
        <div className="relative mb-3 h-[1px] overflow-hidden bg-gray-200 dark:bg-gray-700" />
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-64px)] min-h-0 w-full max-w-[1200px] flex-col overflow-hidden bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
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
          <span className="text-slate-900 dark:text-slate-200">{currentAgent.name}</span>
        </nav>
        <div className="mt-3 mb-4" />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div
          className={`${isSettingsOpen ? 'hidden lg:block lg:w-1/2 lg:basis-1/2' : 'block lg:w-full lg:basis-full'} min-h-0 min-w-0 flex-1 transition-[flex-basis,width] duration-200 ease-out lg:flex-none`}
        >
          <ConversationList
            agentId={agentId}
            initialPath={initialPath}
            initialFolders={initialFolders}
            initialConversations={initialConversations}
            toolbarRightActions={
              !isSettingsOpen ? (
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  aria-label="Open Settings"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Settings className="h-4 w-4" />
                  <span className="hidden sm:inline">Open Settings</span>
                </button>
              ) : null
            }
          />
        </div>

        <div
          className={`${isSettingsOpen ? 'block' : 'hidden'} min-h-0 min-w-0 flex-1 bg-slate-50 lg:hidden dark:bg-slate-800`}
        >
          <div className="flex h-full min-h-0 flex-col overflow-hidden">
            {renderSettingsToolbar()}
            <div className="-mt-6 flex min-h-0 flex-1 flex-col overflow-hidden">{renderSection()}</div>
          </div>
        </div>

        <div
          className={`${isSettingsOpen ? 'opacity-100 lg:w-1/2 lg:basis-1/2' : 'opacity-0 lg:w-0 lg:basis-0'} hidden min-h-0 min-w-0 shrink-0 overflow-hidden bg-slate-50 transition-[flex-basis,width,opacity] duration-200 ease-out lg:block dark:bg-slate-800`}
        >
          <div
            className={`${isSettingsOpen ? 'translate-x-0' : 'translate-x-full'} flex h-full min-h-0 w-full flex-col overflow-hidden transition-transform duration-200 ease-out`}
          >
            {renderSettingsToolbar()}
            <div className="-mt-6 flex min-h-0 flex-1 flex-col overflow-hidden">{renderSection()}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

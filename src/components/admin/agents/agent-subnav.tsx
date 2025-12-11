'use client'

import { Agent } from '@/components/chat/types'
import { Listbox, ListboxOption } from '@/components/ui/catalyst/listbox'
import { useAuth } from '@/hooks/use-auth'
import { Settings } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import AgentSettingsModal from './agent-settings-modal'

interface RouteItem {
  key: string
  label: string
  href: string
}

interface Props {
  agent: Agent
  agentId: string
  current: string
  routes?: RouteItem[]
}

export default function AgentSubnav({ agent, agentId, current, routes }: Props) {
  const router = useRouter()
  const [openSettings, setOpenSettings] = useState(false)
  const { isOwnerOrHasMinRole } = useAuth()

  const options = useMemo<RouteItem[]>(() => {
    if (routes && routes.length) return routes
    return [
      { key: 'convos', label: 'Conversations', href: `/agents/${agentId}/convos` },
      { key: 'personality', label: 'Personality', href: `/agents/${agentId}/personality` },
    ]
  }, [routes, agentId])

  const value = options.find((o) => o.key === current) || options[0]

  function handleChange(next: RouteItem | null) {
    if (next) router.push(next.href)
  }

  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="w-[12rem] flex-none sm:w-[14rem]">
        <Listbox<RouteItem>
          value={value as any}
          onChange={handleChange as any}
          aria-label="Navigate agent pages"
          placeholder="Navigate"
          className="w-full max-w-40"
        >
          {options.map((opt) => (
            <ListboxOption key={opt.key} value={opt as any}>
              <div className="flex items-center gap-2">
                <span className="text-sm">{opt.label}</span>
              </div>
            </ListboxOption>
          ))}
        </Listbox>
      </div>

      {isOwnerOrHasMinRole(agent?.creator_id, 'super-admin') ? (
        <button
          onClick={() => setOpenSettings(true)}
          aria-label="Open agent settings"
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:ring-2 focus:ring-slate-400 focus:outline-none sm:h-9 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Settings</span>
        </button>
      ) : null}

      {openSettings ? <AgentSettingsModal agent={agent} onClose={() => setOpenSettings(false)} /> : null}
    </div>
  )
}

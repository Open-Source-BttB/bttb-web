'use client'

import { Agent, AGENT_INTRO_EMPTY_PLACEHOLDER, AgentIntroOption } from '@/components/chat/types'
import { Button } from '@/components/ui/catalyst/button'
import { Input } from '@/components/ui/catalyst/input'
import { Textarea } from '@/components/ui/catalyst/textarea'
import { AgentAPI } from '@/lib/api/agent.api'
import { Reorder, useDragControls } from 'motion/react'
import { GripVertical, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SettingsSectionLayout } from './settings-section-layout'

interface Props {
  agent: Agent
  onSaved?: (agent: Agent) => void
  readOnly?: boolean
}

type IntroOptionDraft = AgentIntroOption & {
  id: string
}

function createEmptyOption(): IntroOptionDraft {
  return {
    id: Math.random().toString(36).slice(2, 11),
    text: '',
    label: '',
    prompt: '',
  }
}

function toDraft(option: AgentIntroOption): IntroOptionDraft {
  return {
    id: Math.random().toString(36).slice(2, 11),
    text: option.text ?? '',
    label: option.label ?? '',
    prompt: option.prompt ?? '',
  }
}

function sanitizeOptions(options: IntroOptionDraft[]): AgentIntroOption[] {
  return options
    .map((option) => ({
      text: option.text.trim(),
      label: option.label.trim(),
      prompt: option.prompt.trim(),
    }))
    .filter((option) => option.text || option.label || option.prompt)
}

interface IntroOptionCardProps {
  option: IntroOptionDraft
  index: number
  readOnly: boolean
  onRemove: (id: string) => void
  onChange: (id: string, patch: Partial<AgentIntroOption>) => void
}

function IntroOptionCard({
  option,
  index,
  readOnly,
  onRemove,
  onChange,
}: IntroOptionCardProps) {
  const dragControls = useDragControls()

  return (
    <Reorder.Item
      value={option}
      drag={!readOnly}
      dragListener={false}
      dragControls={dragControls}
      className="rounded-xl border border-gray-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <button
            type="button"
            disabled={readOnly}
            onPointerDown={(event) => {
              if (readOnly) return
              dragControls.start(event)
            }}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 bg-white text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-700"
            aria-label={`Drag option ${index + 1}`}
          >
            <GripVertical className="h-4 w-4" />
          </button>
          Option {index + 1}
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={() => onRemove(option.id)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 bg-white text-slate-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-red-500/40 dark:hover:bg-red-500/10 dark:hover:text-red-300"
            aria-label={`Remove option ${index + 1}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="space-y-2">
        <Input
          value={option.text}
          disabled={readOnly}
          onChange={(event) => {
            if (readOnly) return
            onChange(option.id, { text: event.target.value })
          }}
          placeholder='Option text (e.g. "Want a quick plan?")'
        />
        <Input
          value={option.label}
          disabled={readOnly}
          onChange={(event) => {
            if (readOnly) return
            onChange(option.id, { label: event.target.value })
          }}
          placeholder='Button label (e.g. "Start")'
        />
        <Textarea
          rows={2}
          value={option.prompt}
          disabled={readOnly}
          onChange={(event) => {
            if (readOnly) return
            onChange(option.id, { prompt: event.target.value })
          }}
          placeholder='Prompt to prefill in chat input (e.g. "Create a 7-day plan for me.")'
        />
      </div>
    </Reorder.Item>
  )
}

export function IntroSettingsTab({ agent, onSaved, readOnly = false }: Props) {
  const initialOptions = useMemo<IntroOptionDraft[]>(() => {
    const fromAgent = (agent.intro_options ?? []).map(toDraft)
    return fromAgent.length > 0 ? fromAgent : [createEmptyOption()]
  }, [agent.intro_options])

  const [intro, setIntro] = useState(agent.intro ?? '')
  const [options, setOptions] = useState<IntroOptionDraft[]>(initialOptions)
  const [baselineIntro, setBaselineIntro] = useState(agent.intro ?? '')
  const [baselineOptions, setBaselineOptions] = useState<AgentIntroOption[]>(() =>
    sanitizeOptions(initialOptions)
  )
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)

  const normalizedOptions = useMemo(() => sanitizeOptions(options), [options])
  const hasChanges = useMemo(() => {
    return (
      intro !== baselineIntro ||
      JSON.stringify(normalizedOptions) !== JSON.stringify(baselineOptions)
    )
  }, [intro, baselineIntro, normalizedOptions, baselineOptions])

  async function handleSave() {
    if (saving || readOnly) return
    setSaving(true)
    try {
      const payload = {
        intro: intro.trim() || '',
        intro_options: normalizedOptions,
      }
      const saved = await AgentAPI.patchAgent(agent.id, payload)
      setBaselineIntro(intro)
      setBaselineOptions(normalizedOptions)
      setJustSaved(true)
      onSaved?.(saved)
    } finally {
      setSaving(false)
    }
  }

  const footer = readOnly ? null : (
    <div className="flex items-center justify-end gap-2">
      {justSaved ? (
        <span className="text-sm font-medium text-green-600 dark:text-green-400">Saved</span>
      ) : (
        <Button color="indigo" onClick={handleSave} disabled={saving || !hasChanges}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      )}
    </div>
  )

  return (
    <SettingsSectionLayout footer={footer}>
      <div className="space-y-5">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Intro, greeting message shown at the start of chat
          </label>
          <Textarea
            rows={3}
            value={intro}
            disabled={readOnly}
            onChange={(event) => {
              if (readOnly) return
              setIntro(event.target.value)
              setJustSaved(false)
            }}
            className="w-full"
            placeholder={AGENT_INTRO_EMPTY_PLACEHOLDER}
          />
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Intro options</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add quick-start prompts shown below the intro for new conversations.
            </p>
          </div>

          <Reorder.Group
            axis="y"
            values={options}
            onReorder={(next) => {
              if (readOnly) return
              setOptions(next)
              setJustSaved(false)
            }}
            className="space-y-3"
          >
            {options.map((option, index) => (
              <IntroOptionCard
                key={option.id}
                option={option}
                index={index}
                readOnly={readOnly}
                onRemove={(id) => {
                  setOptions((current) => current.filter((item) => item.id !== id))
                  setJustSaved(false)
                }}
                onChange={(id, patch) => {
                  setOptions((current) =>
                    current.map((item) =>
                      item.id === id ? { ...item, ...patch } : item
                    )
                  )
                  setJustSaved(false)
                }}
              />
            ))}
          </Reorder.Group>

          {!readOnly && (
            <Button
              plain
              onClick={() => {
                setOptions((current) => [...current, createEmptyOption()])
                setJustSaved(false)
              }}
              className="w-full justify-center border border-dashed border-gray-300 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:bg-slate-800"
            >
              <Plus data-slot="icon" />
              Add new option
            </Button>
          )}
        </div>
      </div>
    </SettingsSectionLayout>
  )
}

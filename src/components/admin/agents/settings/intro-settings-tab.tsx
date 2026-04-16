'use client'

import Message from '@/components/chat/message'
import { Agent, AGENT_INTRO_DEFAULT, AGENT_INTRO_EMPTY_PLACEHOLDER, AgentIntroOption } from '@/components/chat/types'
import { FloatingTooltipTrigger } from '@/components/ui'
import { Button } from '@/components/ui/catalyst/button'
import { Input } from '@/components/ui/catalyst/input'
import { Textarea } from '@/components/ui/catalyst/textarea'
import { AgentAPI } from '@/lib/api/agent.api'
import { MessageItem } from '@/lib/assistant'
import useConversationStore from '@/stores/useConversationStore'
import useIntroPreviewStore from '@/stores/useIntroPreviewStore'
import { Eye, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react'
import { Reorder, useDragControls } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { SettingsSectionLayout } from './settings-section-layout'

const SEND_INTRO_OPTION_DIRECTLY = true

/** Shown when Preview is unavailable (no chat beside the panel). */
const PREVIEW_UNAVAILABLE_TOOLTIP =
  'Open a conversation with this agent so the chat is on the left (e.g. pick a thread under Agents). ' +
  'Then you can use Preview to test intro options and send prompts to the assistant.'

interface Props {
  agent: Agent
  onSaved?: (agent: Agent) => void
  readOnly?: boolean
  /** Forces read-only preview mode even if user could otherwise edit. */
  forceReadOnlyPreview?: boolean
  /**
   * Called after a preview option successfully triggers a chat action.
   * Used to close panels on small screens so the user can focus on the chat response.
   */
  onPreviewActionCommitted?: () => void
  /**
   * True when the right panel is shown next to an open conversation chat
   * (`/c/[conversationId]`). Intro preview can send option prompts to that chat.
   */
  introPreviewChatAttached?: boolean
}

type IntroOptionDraft = AgentIntroOption & {
  id: string
}

type ViewMode = 'edit' | 'preview'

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

function IntroOptionCard({ option, index, readOnly, onRemove, onChange }: IntroOptionCardProps) {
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

export function IntroSettingsTab({
  agent,
  onSaved,
  readOnly = false,
  forceReadOnlyPreview = false,
  onPreviewActionCommitted,
  introPreviewChatAttached = false,
}: Props) {
  const initialOptions = useMemo<IntroOptionDraft[]>(() => {
    const fromAgent = (agent.intro_options ?? []).map(toDraft)
    return fromAgent.length > 0 ? fromAgent : [createEmptyOption()]
  }, [agent.intro_options])

  const [intro, setIntro] = useState(agent.intro ?? '')
  const [options, setOptions] = useState<IntroOptionDraft[]>(initialOptions)
  const [baselineIntro, setBaselineIntro] = useState(agent.intro ?? '')
  const [baselineOptions, setBaselineOptions] = useState<AgentIntroOption[]>(() => sanitizeOptions(initialOptions))
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('preview')

  const sendFromIntroPreview = useIntroPreviewStore((s) => s.sendFromIntroPreview)
  const isAssistantLoading = useConversationStore((s) => s.isAssistantLoading)
  const isAssistantStreaming = useConversationStore((s) => s.isAssistantStreaming)

  const effectiveReadOnly = readOnly || forceReadOnlyPreview
  // Preview actions should be available to all users when an attached chat is present (chat page).
  // Edit mode remains gated by `effectiveReadOnly`.
  const isPreviewReadOnly = !introPreviewChatAttached

  const normalizedOptions = useMemo(() => sanitizeOptions(options), [options])
  const hasChanges = useMemo(() => {
    return intro !== baselineIntro || JSON.stringify(normalizedOptions) !== JSON.stringify(baselineOptions)
  }, [intro, baselineIntro, normalizedOptions, baselineOptions])

  const introOptionsForPreview = useMemo(() => {
    return normalizedOptions.filter((option) => option?.prompt?.trim())
  }, [normalizedOptions])

  const previewIntroMessage: MessageItem = useMemo(
    () => ({
      type: 'message',
      role: 'assistant',
      content: [
        {
          type: 'output_text',
          text: intro.trim() || AGENT_INTRO_DEFAULT,
        },
      ],
    }),
    [intro]
  )

  async function handleSave() {
    if (saving || effectiveReadOnly) return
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

  function handlePreviewOptionActivate(prompt: string) {
    const trimmed = prompt.trim()
    if (!trimmed || isPreviewReadOnly) return
    const fn = useIntroPreviewStore.getState().sendFromIntroPreview
    if (!fn) return
    if (!canSendPreview) return
    fn(trimmed)
    onPreviewActionCommitted?.()
  }

  const canSendPreview =
    introPreviewChatAttached &&
    !!sendFromIntroPreview &&
    !(SEND_INTRO_OPTION_DIRECTLY && (isAssistantLoading || isAssistantStreaming))

  useEffect(() => {
    if (!effectiveReadOnly) return
    setViewMode('preview')
  }, [effectiveReadOnly])

  const footer =
    effectiveReadOnly || viewMode === 'preview' ? null : (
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

  const modeToggle = (
    <div
      className="inline-flex rounded-lg border border-gray-200 p-0.5 dark:border-slate-700"
      role="group"
      aria-label="Intro editor mode"
    >
      <button
        type="button"
        disabled={effectiveReadOnly}
        onClick={() => {
          if (effectiveReadOnly) return
          setViewMode('edit')
        }}
        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
          viewMode === 'edit'
            ? 'bg-indigo-600 text-white dark:bg-indigo-500'
            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
        }`}
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden />
        Edit
      </button>
      <FloatingTooltipTrigger content={PREVIEW_UNAVAILABLE_TOOLTIP} enabled={!introPreviewChatAttached}>
        <button
          type="button"
          onClick={() => {
            setViewMode('preview')
          }}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
            viewMode === 'preview'
              ? 'bg-indigo-600 text-white dark:bg-indigo-500'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden />
          Preview
        </button>
      </FloatingTooltipTrigger>
    </div>
  )

  return (
    <SettingsSectionLayout footer={footer}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Intro</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {viewMode === 'edit'
                ? 'Greeting and quick-start options for new conversations.'
                : isPreviewReadOnly
                  ? 'Matches the start of a new chat. Preview is read-only here.'
                  : 'Matches the start of a new chat. Clicks send the option prompt to the open chat.'}
            </p>
          </div>
          {modeToggle}
        </div>

        {viewMode === 'edit' ? (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Intro, greeting message shown at the start of chat
              </label>
              <Textarea
                rows={3}
                value={intro}
                disabled={effectiveReadOnly}
                onChange={(event) => {
                  if (effectiveReadOnly) return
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
                  if (effectiveReadOnly) return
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
                    readOnly={effectiveReadOnly}
                    onRemove={(id) => {
                      setOptions((current) => current.filter((item) => item.id !== id))
                      setJustSaved(false)
                    }}
                    onChange={(id, patch) => {
                      setOptions((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)))
                      setJustSaved(false)
                    }}
                  />
                ))}
              </Reorder.Group>

              {!effectiveReadOnly && (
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
          </>
        ) : (
          <div className="space-y-4">
            {!sendFromIntroPreview && introPreviewChatAttached && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Loading chat… preview actions will be available shortly.
              </p>
            )}
            {!introPreviewChatAttached && (
              <div
                role="status"
                className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-100"
              >
                <span className="font-medium">Warning:</span> Preview actions are disabled
                outside an attached chat.
              </div>
            )}
            <div className="container mx-auto max-w-4xl px-0">
              <div className="flex flex-col space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm ring-1 ring-black/5 dark:border-slate-600 dark:bg-slate-900 dark:shadow-md dark:ring-white/10">
                <Message message={previewIntroMessage} onRetry={() => {}} />
                {introOptionsForPreview.length > 0 ? (
                  <ul className="ml-2 flex max-w-full list-none flex-col gap-2 md:max-w-[80%]" role="list">
                    {introOptionsForPreview.map((option, optionIndex) => {
                      const introDisabled =
                        !option.prompt?.trim() || isPreviewReadOnly || !canSendPreview
                      return (
                        <li key={`${option.text}-${option.label}-${optionIndex}`} className="list-none">
                          <button
                            type="button"
                            disabled={introDisabled}
                            onClick={() => handlePreviewOptionActivate(option.prompt ?? '')}
                            className="flex w-full flex-col gap-1.5 rounded-lg border border-gray-300 bg-slate-100 px-3 py-2 text-left transition hover:bg-slate-200/90 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
                          >
                            <p className="text-xs leading-snug text-slate-700 dark:text-slate-200">
                              {option.text || 'Option'}
                            </p>
                            <div className="flex w-full justify-end">
                              <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--color-brand)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-brand-foreground)]">
                                {option.label?.trim() || 'Use'}
                              </span>
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <div className="rounded-lg border border-gray-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <span className="font-medium">Info:</span> No options with prompts yet.
                    Switch to Edit to add prompts, or save options with non-empty prompt fields.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </SettingsSectionLayout>
  )
}

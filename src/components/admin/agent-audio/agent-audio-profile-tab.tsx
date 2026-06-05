'use client'

import { SettingsSectionLayout } from '@/components/admin/agents/settings/settings-section-layout'
import { Agent } from '@/components/chat/types'
import { Listbox, ListboxLabel, ListboxOption } from '@/components/ui/catalyst/listbox'
import { useAuth } from '@/hooks'
import {
  AgentAudioAPI,
  AgentAudioProfileResponse,
  AgentVibe,
  AgentVoice,
  DEFAULT_VOICE_PROVIDER,
  fetchVoiceSampleBlob,
} from '@/lib/api/agent-audio.api'
import { PublicAgentSettingsAPI } from '@/lib/api/public-agent-settings.api'
import { Dropdown, DropdownButton, DropdownItem, DropdownMenu } from '@/ui-kit'
import { ChevronDownIcon } from '@heroicons/react/16/solid'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

interface Props {
  agent: Agent
  canEdit?: boolean
  usePublicApi?: boolean
}

export function AgentAudioProfileTab({
  agent,
  canEdit = true,
  usePublicApi = false,
}: Props) {
  const { hasMinRole } = useAuth()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [voices, setVoices] = useState<AgentVoice[]>([])
  const [vibeTemplates, setVibeTemplates] = useState<AgentVibe[]>([])
  const [profileWrap, setProfileWrap] = useState<AgentAudioProfileResponse | null>(null)

  const [voiceCode, setVoiceCode] = useState('')
  const [vibeText, setVibeText] = useState('')
  const [savedVoiceCode, setSavedVoiceCode] = useState('')
  const [savedVibeText, setSavedVibeText] = useState('')

  const [refreshingTemplates, setRefreshingTemplates] = useState(false)
  const templatesRefreshInFlight = useRef(false)

  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [previewText, setPreviewText] = useState('Hello, this is a voice preview.')
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewPlaying, setPreviewPlaying] = useState(false)
  const [samplePlaying, setSamplePlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const sampleUrlRef = useRef<string | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  const playbackSourceRef = useRef<'sample' | 'preview' | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const audio = usePublicApi
        ? await PublicAgentSettingsAPI.getAudioProfile(agent.id)
        : await AgentAudioAPI.getAudioProfile(agent.id)
      setProfileWrap(audio)

      const code =
        audio.profile?.response_voice?.code ??
        audio.resolved_response.resolved_voice_code ??
        'ash'
      const storedVibe = audio.profile?.vibe_text ?? ''

      setVoiceCode(code)
      setVibeText(storedVibe)
      setSavedVoiceCode(code)
      setSavedVibeText(storedVibe)

      const [voicesRes, vibesRes] = await Promise.allSettled([
        usePublicApi
          ? PublicAgentSettingsAPI.listVoices()
          : AgentAudioAPI.listVoices({ provider_name: DEFAULT_VOICE_PROVIDER }),
        usePublicApi
          ? PublicAgentSettingsAPI.listVibes()
          : AgentAudioAPI.listVibes(),
      ])

      if (voicesRes.status === 'fulfilled') {
        setVoices(voicesRes.value.filter((v) => v.is_active))
      } else {
        setVoices([])
      }

      if (vibesRes.status === 'fulfilled') {
        setVibeTemplates(Array.isArray(vibesRes.value) ? vibesRes.value : [])
      } else {
        setVibeTemplates([])
      }
    } catch (e) {
      console.error(e)
      setLoadError('Could not load voice settings.')
    } finally {
      setLoading(false)
    }
  }, [agent.id, usePublicApi])

  useEffect(() => {
    void reload()
  }, [reload])

  const voiceOptions = useMemo(() => {
    const byCode = new Map<string, AgentVoice>()
    const usable = (x: AgentVoice) => x.supports_response && x.supports_stt
    for (const v of voices.filter(usable)) {
      byCode.set(v.code, v)
    }
    const rv = profileWrap?.profile?.response_voice
    if (rv && !byCode.has(rv.code)) {
      byCode.set(rv.code, rv)
    }
    return Array.from(byCode.values()).sort((a, b) => a.label.localeCompare(b.label))
  }, [voices, profileWrap?.profile?.response_voice])

  const selectedVoice = useMemo(() => voiceOptions.find((v) => v.code === voiceCode) ?? null, [voiceOptions, voiceCode])

  const sortedTemplates = useMemo(
    () =>
      [...vibeTemplates]
        .filter((v) => v.is_active)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [vibeTemplates]
  )
  const canRefreshTemplates = canEdit && hasMinRole('super-admin')
  const showVibesAdminLink = hasMinRole('super-admin')

  const hasChanges = voiceCode !== savedVoiceCode || vibeText.trim() !== savedVibeText.trim()

  async function handleSave() {
    if (!canEdit) return
    setSaving(true)
    setJustSaved(false)
    setLoadError(null)
    try {
      await AgentAudioAPI.putAudioProfile(agent.id, {
        provider_name: DEFAULT_VOICE_PROVIDER,
        voice: voiceCode,
        vibe_text: vibeText.trim(),
      })
      const next = await AgentAudioAPI.getAudioProfile(agent.id)
      setProfileWrap(next)
      setSavedVoiceCode(voiceCode)
      setSavedVibeText(vibeText.trim())
      setJustSaved(true)
    } catch (e) {
      console.error(e)
      setLoadError('Save failed. Check your permissions and try again.')
    } finally {
      setSaving(false)
    }
  }

  function handleInteraction() {
    setJustSaved(false)
  }

  const handleRefreshTemplates = useCallback(async () => {
    if (!canEdit || templatesRefreshInFlight.current) return
    templatesRefreshInFlight.current = true
    setRefreshingTemplates(true)
    try {
      const vbList = await AgentAudioAPI.listVibes()
      setVibeTemplates(Array.isArray(vbList) ? vbList : [])
    } catch (e) {
      console.error(e)
      setLoadError('Could not refresh templates.')
    } finally {
      templatesRefreshInFlight.current = false
      setRefreshingTemplates(false)
    }
  }, [canEdit])

  const handleApplyTemplate = useCallback(
    (templateId: string) => {
      const template = vibeTemplates.find((x) => x.id === templateId)
      if (!template) return
      setVibeText(template.prompt ?? '')
    },
    [vibeTemplates]
  )

  function stopPreviewPlayback() {
    if (playbackSourceRef.current !== 'preview') return
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setPreviewPlaying(false)
    playbackSourceRef.current = null
  }

  async function handlePreview() {
    const t = previewText.trim()
    if (!t || previewLoading) return
    if (previewPlaying) {
      stopPreviewPlayback()
      return
    }
    const voice = voiceCode.trim() || 'ash'
    const vibe = vibeText.trim()
    if (sampleUrlRef.current) {
      URL.revokeObjectURL(sampleUrlRef.current)
      sampleUrlRef.current = null
    }
    setSamplePlaying(false)
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setPreviewLoading(true)
    try {
      const blob = await AgentAudioAPI.previewTts({
        text: t,
        agent_id: agent.id,
        voice,
        vibe_text: vibe || undefined,
        provider_name: DEFAULT_VOICE_PROVIDER,
        format: 'wav',
      })
      const url = URL.createObjectURL(blob)
      previewUrlRef.current = url
      if (!audioRef.current) {
        URL.revokeObjectURL(url)
        previewUrlRef.current = null
        return
      }
      audioRef.current.pause()
      audioRef.current.src = url
      playbackSourceRef.current = 'preview'
      await audioRef.current.play()
      setPreviewPlaying(true)
    } catch (e) {
      console.error(e)
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = null
      }
      playbackSourceRef.current = null
      setPreviewPlaying(false)
    } finally {
      setPreviewLoading(false)
    }
  }

  async function handlePlaySample() {
    if (!selectedVoice || samplePlaying) return
    if (!selectedVoice.sample_audio_path) return
    stopPreviewPlayback()
    setSamplePlaying(true)
    try {
      const blob = await fetchVoiceSampleBlob(selectedVoice.code, DEFAULT_VOICE_PROVIDER)
      if (!blob) {
        setSamplePlaying(false)
        return
      }
      if (sampleUrlRef.current) {
        URL.revokeObjectURL(sampleUrlRef.current)
      }
      const url = URL.createObjectURL(blob)
      sampleUrlRef.current = url
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = url
        playbackSourceRef.current = 'sample'
        await audioRef.current.play()
      }
    } catch (e) {
      console.error(e)
      if (sampleUrlRef.current) {
        URL.revokeObjectURL(sampleUrlRef.current)
        sampleUrlRef.current = null
      }
      setSamplePlaying(false)
      playbackSourceRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (sampleUrlRef.current) URL.revokeObjectURL(sampleUrlRef.current)
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  const footer = !canEdit ? null : (
    <div className="flex items-center justify-end gap-2">
      {justSaved ? (
        <span className="text-sm font-medium text-green-600 dark:text-green-400">Saved</span>
      ) : (
        <button
          type="button"
          disabled={saving || !hasChanges}
          onClick={() => void handleSave()}
          className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      )}
    </div>
  )

  if (loading) {
    return (
      <SettingsSectionLayout footer={footer}>
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading voice settings…</p>
      </SettingsSectionLayout>
    )
  }

  if (loadError && !profileWrap) {
    return (
      <SettingsSectionLayout footer={footer}>
        <p className="text-sm text-red-600 dark:text-red-400">{loadError}</p>
        <button
          type="button"
          onClick={() => void reload()}
          className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          Retry
        </button>
      </SettingsSectionLayout>
    )
  }

  return (
    <SettingsSectionLayout footer={footer}>
      <audio
        ref={audioRef}
        className="hidden"
        onEnded={() => {
          if (playbackSourceRef.current === 'preview') {
            if (previewUrlRef.current) {
              URL.revokeObjectURL(previewUrlRef.current)
              previewUrlRef.current = null
            }
            setPreviewPlaying(false)
            playbackSourceRef.current = null
          } else {
            setSamplePlaying(false)
            playbackSourceRef.current = null
          }
        }}
      />
      <div
        className="space-y-6"
        onFocusCapture={canEdit ? handleInteraction : undefined}
        onClick={canEdit ? handleInteraction : undefined}
      >
        {loadError ? <p className="text-sm text-amber-700 dark:text-amber-300">{loadError}</p> : null}

        <div>
          <label className="block text-sm font-medium text-slate-900 dark:text-slate-100">Voice</label>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Voice the model will use for this agent. Only compatible catalog voices are shown. If nothing is saved yet,
            the server defaults to <span className="font-mono">ash</span>.
          </p>
          <div className="mt-2 max-w-md">
            <Listbox<string>
              value={voiceCode}
              onChange={(next) => {
                if (next != null) setVoiceCode(next)
              }}
              disabled={!canEdit}
              placeholder="Select voice"
              className="w-full [&>span]:min-h-9 [&>span]:py-[calc(--spacing(1.5)-1px)]"
            >
              {voiceOptions.map((v) => (
                <ListboxOption key={v.id} value={v.code}>
                  <ListboxLabel className="text-sm">
                    {v.label}
                    <span className="text-slate-500 dark:text-slate-400"> ({v.code})</span>
                  </ListboxLabel>
                </ListboxOption>
              ))}
            </Listbox>
          </div>
          {selectedVoice?.sample_audio_path ? (
            <button
              type="button"
              disabled={!canEdit || samplePlaying}
              onClick={() => void handlePlaySample()}
              className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 disabled:opacity-50 dark:text-indigo-400"
            >
              {samplePlaying ? 'Playing…' : 'Play sample'}
            </button>
          ) : (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">No sample for this voice.</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Vibe</h3>
            <div className="flex items-center gap-2">
              <Dropdown>
                <DropdownButton
                  plain
                  disabled={!canEdit}
                  className="h-9 rounded-md px-3 text-sm text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  Examples
                  <ChevronDownIcon />
                </DropdownButton>
                <DropdownMenu
                  anchor="bottom end"
                  className="w-64 rounded-lg border border-gray-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800"
                >
                  <DropdownItem
                    className="cursor-pointer rounded-md px-3 py-2 text-sm text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-700"
                    onClick={() => setVibeText('')}
                  >
                    No vibe
                  </DropdownItem>
                  {sortedTemplates.map((template) => (
                    <DropdownItem
                      key={template.id}
                      className="cursor-pointer rounded-md px-3 py-2 text-sm text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-700"
                      onClick={() => handleApplyTemplate(template.id)}
                    >
                      {template.name}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
              {showVibesAdminLink ? (
                <Link
                  href="/admin/agent-vibes"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs font-medium text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Manage vibes
                </Link>
              ) : null}
              {canRefreshTemplates ? (
                <button
                  type="button"
                  disabled={refreshingTemplates}
                  onClick={() => void handleRefreshTemplates()}
                  title="Refresh examples"
                  aria-label="Refresh examples"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ArrowPathIcon className={`h-4 w-4 ${refreshingTemplates ? 'animate-spin' : ''}`} aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Describe how this agent should sound in voice responses: tone, pace, accent, energy, and anything that
            shapes delivery. Use Examples for a quick start, or write your own. Leave blank if you do not want a
            speaking style beyond the default voice.
          </p>
          <label htmlFor="agent-audio-vibe-text" className="sr-only">
            Vibe instructions
          </label>
          <textarea
            id="agent-audio-vibe-text"
            value={vibeText}
            onChange={(e) => setVibeText(e.target.value)}
            rows={8}
            disabled={!canEdit}
            spellCheck
            placeholder="Custom instructions for how this agent should sound, or choose an example above…"
            className="mt-3 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-lg border border-gray-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Speech preview</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try a short line with the voice and vibe above. Preview uses your current fields (no need to save first).
            Save when you are happy with the profile.
          </p>
          <label htmlFor="agent-audio-preview-source" className="sr-only">
            Preview text
          </label>
          <textarea
            id="agent-audio-preview-source"
            value={previewText}
            onChange={(e) => setPreviewText(e.target.value)}
            rows={4}
            disabled={!canEdit}
            spellCheck
            placeholder="Type something to hear with the current voice and vibe…"
            className="mt-3 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          />
          <button
            type="button"
            disabled={!canEdit || previewLoading || (!previewPlaying && !previewText.trim())}
            onClick={() => void handlePreview()}
            className={`mt-3 rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-60 ${
              previewPlaying
                ? 'border border-gray-200 bg-slate-100 text-slate-900 hover:bg-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400'
            }`}
          >
            {previewLoading ? 'Generating…' : previewPlaying ? 'Stop' : 'Preview speech'}
          </button>
        </div>
      </div>
    </SettingsSectionLayout>
  )
}

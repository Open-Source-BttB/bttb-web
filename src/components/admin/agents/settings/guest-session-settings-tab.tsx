'use client'

import { Button } from '@/components/ui/catalyst/button'
import { Input } from '@/components/ui/catalyst/input'
import { useAuth } from '@/hooks'
import { GuestSessionAPI } from '@/lib/api/guest-session.api'
import type {
  GuestSessionSettings,
  GuestSessionSettingsPatch,
  GuestSessionSettingsPayload,
} from '@/lib/guest-session/types'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SettingsSectionLayout } from './settings-section-layout'

interface Props {
  readOnly?: boolean
}

function toPayload(settings: GuestSessionSettings): GuestSessionSettingsPayload {
  return {
    token_cookie: settings.token_cookie,
    max_exchanges: settings.max_exchanges,
    max_tokens: settings.max_tokens,
    max_output_tokens: settings.max_output_tokens,
    max_sessions_per_ip: settings.max_sessions_per_ip,
    session_ttl_hours: settings.session_ttl_hours,
    purge_after_hours: settings.purge_after_hours,
  }
}

const READ_ONLY_FIELD_KEYS = new Set<keyof GuestSessionSettingsPayload>([
	'token_cookie',
])

type EditableGuestSessionField = Exclude<
	keyof GuestSessionSettingsPayload,
	'token_cookie'
>

const EDITABLE_FIELD_KEYS: EditableGuestSessionField[] = [
	'max_exchanges',
	'max_tokens',
	'max_output_tokens',
	'max_sessions_per_ip',
	'session_ttl_hours',
	'purge_after_hours',
]

function buildPatch(
	baseline: GuestSessionSettingsPayload,
	current: GuestSessionSettingsPayload,
): GuestSessionSettingsPatch {
	const patch: GuestSessionSettingsPatch = {}
	for (const key of EDITABLE_FIELD_KEYS) {
		if (current[key] !== baseline[key]) {
			patch[key] = current[key]
		}
	}
	return patch
}

const FIELD_META: {
	key: keyof GuestSessionSettingsPayload
	label: string
	hint: string
	min?: number
	fieldReadOnly?: boolean
}[] = [
	{
		key: 'token_cookie',
		label: 'Token cookie name',
		hint: 'HttpOnly cookie name issued for guest sessions (read-only).',
		fieldReadOnly: true,
	},
  {
    key: 'max_exchanges',
    label: 'Max messages per trial session',
    hint: 'How many chat turns a guest can send in a trial session.',
    min: 0,
  },
  {
    key: 'max_tokens',
    label: 'Total trial token budget',
    hint: 'Sum of user and assistant tokens allowed across the whole session.',
    min: 0,
  },
  {
    key: 'max_output_tokens',
    label: 'Max tokens per assistant reply',
    hint: 'Caps the length of a single assistant message.',
    min: 1,
  },
  {
    key: 'max_sessions_per_ip',
    label: 'Max sessions per IP',
    hint: 'New guest sessions allowed per IP within the rolling window.',
    min: 0,
  },
  {
    key: 'session_ttl_hours',
    label: 'Session TTL (hours)',
    hint: 'How long a guest session stays valid.',
    min: 1,
  },
  {
    key: 'purge_after_hours',
    label: 'Purge after (hours)',
    hint: 'When guest data is removed after inactivity.',
    min: 1,
  },
]

export function GuestSessionSettingsTab({ readOnly = false }: Props) {
  const { hasMinRole } = useAuth()
  const canEdit = hasMinRole('super-admin')
  const effectiveReadOnly = readOnly || !canEdit

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [form, setForm] = useState<GuestSessionSettingsPayload | null>(null)
  const [baseline, setBaseline] = useState<GuestSessionSettingsPayload | null>(null)
  const [meta, setMeta] = useState<Pick<GuestSessionSettings, 'created_at' | 'updated_at'> | null>(null)

  const loadSettings = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await GuestSessionAPI.getSettings()
      const payload = toPayload(data)
      setForm(payload)
      setBaseline(payload)
      setMeta({ created_at: data.created_at, updated_at: data.updated_at })
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load guest session settings')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSettings()
  }, [loadSettings])

  const hasChanges = useMemo(() => {
    if (!form || !baseline) return false
    return JSON.stringify(form) !== JSON.stringify(baseline)
  }, [form, baseline])

  async function handleSave() {
    if (!form || !baseline || effectiveReadOnly || saving || !hasChanges) return
    setSaving(true)
    setJustSaved(false)
    try {
      const patch = buildPatch(baseline, form)
      const saved =
        Object.keys(patch).length > 0 ? await GuestSessionAPI.patchSettings(patch) : await GuestSessionAPI.getSettings()
      const payload = toPayload(saved)
      setForm(payload)
      setBaseline(payload)
      setMeta({ created_at: saved.created_at, updated_at: saved.updated_at })
      setJustSaved(true)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to save guest session settings')
    } finally {
      setSaving(false)
    }
  }

  function updateField<K extends keyof GuestSessionSettingsPayload>(key: K, value: GuestSessionSettingsPayload[K]) {
    if (effectiveReadOnly || READ_ONLY_FIELD_KEYS.has(key) || !form) return
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))
    setJustSaved(false)
  }

  const footer =
    effectiveReadOnly || !form ? null : (
      <div className="flex items-center justify-end gap-2">
        {justSaved ? (
          <span className="text-sm font-medium text-green-600 dark:text-green-400">Saved</span>
        ) : (
          <Button color="indigo" onClick={() => void handleSave()} disabled={saving || !hasChanges || loading}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        )}
      </div>
    )

  let body: ReactNode

  if (loading) {
    body = <p className="text-sm text-slate-500 dark:text-slate-400">Loading settings…</p>
  } else if (loadError && !form) {
    body = (
      <div className="space-y-3">
        <p className="text-sm text-red-600 dark:text-red-400">{loadError}</p>
        <Button color="indigo" onClick={() => void loadSettings()}>
          Retry
        </Button>
      </div>
    )
  } else if (!form) {
    body = <p className="text-sm text-slate-500 dark:text-slate-400">No guest session settings available.</p>
  } else {
    body = (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Guest session settings</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Limits and lifecycle for anonymous trial chat on the demo assistant. Trial usage is
            capped separately by message count, total token budget, and per-reply length. Changes
            apply to new guest sessions.
          </p>
          {effectiveReadOnly ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              View only. Super-admin role or above is required to edit.
            </p>
          ) : null}
          {meta ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Updated{' '}
              {new Date(meta.updated_at).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          ) : null}
        </div>

        {loadError ? <p className="text-sm text-red-600 dark:text-red-400">{loadError}</p> : null}

        <div className="space-y-4">
					{FIELD_META.map(({ key, label, hint, min, fieldReadOnly }) => (
            <div key={key} className="space-y-1.5">
              <label
                htmlFor={`guest-session-${key}`}
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                {label}
              </label>
              <Input
                id={`guest-session-${key}`}
                type={key === 'token_cookie' ? 'text' : 'number'}
                value={form[key]}
                min={min}
                readOnly={fieldReadOnly}
                disabled={effectiveReadOnly || fieldReadOnly}
                onChange={(event) => {
                  if (fieldReadOnly) return
                  const parsed = Number.parseInt(event.target.value, 10)
                  if (!Number.isNaN(parsed)) {
                    updateField(key, parsed)
                  }
                }}
                className="w-full"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return <SettingsSectionLayout footer={footer}>{body}</SettingsSectionLayout>
}

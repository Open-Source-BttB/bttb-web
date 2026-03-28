'use client'

import { UserAPI } from '@/lib/api/user.api'
import { USER_PREFERENCE_KEYS } from '@/lib/user/preferences-keys'
import { Description, ErrorBanner, Field, Heading, Label, Switch, Text } from '@/ui-kit'
import { useCallback, useEffect, useState } from 'react'

interface ReasoningPersistencePreferencesCardProps {
  initialEnabled: boolean
}

export function ReasoningPersistencePreferencesCard({ initialEnabled }: ReasoningPersistencePreferencesCardProps) {
  const [enabled, setEnabled] = useState(initialEnabled)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setEnabled(initialEnabled)
  }, [initialEnabled])

  const handleChange = useCallback(
    async (next: boolean) => {
      if (isSaving) return
      const previous = enabled
      setEnabled(next)
      setIsSaving(true)
      setError(null)
      try {
        await UserAPI.upsertUserPreference(USER_PREFERENCE_KEYS.reasoningPersistence, next)
      } catch (err: any) {
        setEnabled(previous)
        setError(err?.message ?? 'Failed to update preference')
      } finally {
        setIsSaving(false)
      }
    },
    [enabled, isSaving]
  )

  return (
    <section className="space-y-4">
      <div>
        <Heading level={2} className="text-lg font-semibold">
          Chat
        </Heading>
        <Text className="text-sm text-slate-500 dark:text-slate-400">
          Options for how assistant responses are stored and shown.
        </Text>
      </div>

      <div className="rounded-lg border border-gray-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
        <div className="border-b border-gray-200 px-6 py-4 dark:border-slate-700">
          <Text className="text-sm font-semibold">Assistant reasoning</Text>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-slate-700">
          <Field className="px-6 py-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-4">
                <Label className="min-w-0 shrink">Reasoning persistence</Label>
                <div className="shrink-0">
                  <Switch checked={enabled} onChange={handleChange} disabled={isSaving} color="indigo" />
                </div>
              </div>
              <Description className="max-w-none">
                When on, reasoning is saved on the server before the reply is shown. Reloading an old conversation can
                show that reasoning again. Off by default.
              </Description>
            </div>
          </Field>
        </div>
        {error && <ErrorBanner message={error} className="mx-6 mb-4" />}
      </div>
    </section>
  )
}

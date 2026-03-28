'use client'

import { UserPreference } from '@/components/auth/types'
import { UserAPI } from '@/lib/api/user.api'
import { getPreference } from '@/lib/user/preferences'
import { USER_PREFERENCE_KEYS } from '@/lib/user/preferences-keys'
import { Description, ErrorBanner, Field, Heading, Label, Switch, Text } from '@/ui-kit'
import { useCallback, useEffect, useMemo, useState } from 'react'

const NOTIFICATION_CATEGORY = 'notification'

function normalizeCategories(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string')
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string')
      }
    } catch {}
  }

  return []
}

interface EmailPreferencesCardProps {
  preferences: UserPreference[] | undefined
}

export function EmailPreferencesCard({ preferences }: EmailPreferencesCardProps) {
  const [unsubscribedCategories, setUnsubscribedCategories] = useState<string[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const isNotificationUnsubscribed = useMemo(
    () => unsubscribedCategories.includes(NOTIFICATION_CATEGORY),
    [unsubscribedCategories]
  )

  const isSubscribedToNotification = !isNotificationUnsubscribed

  useEffect(() => {
    const stored = getPreference(preferences, USER_PREFERENCE_KEYS.emailUnsubscribedCategories, [])
    setUnsubscribedCategories(normalizeCategories(stored))
    setError(null)
    setSuccess(null)
  }, [preferences])

  const handleToggleNotification = useCallback(
    async (nextEnabled: boolean) => {
      if (isSaving) return

      const previous = unsubscribedCategories
      const nextCategories = nextEnabled
        ? unsubscribedCategories.filter((category) => category !== NOTIFICATION_CATEGORY)
        : Array.from(new Set([...unsubscribedCategories, NOTIFICATION_CATEGORY]))

      setUnsubscribedCategories(nextCategories)
      setIsSaving(true)
      setError(null)
      setSuccess(null)

      try {
        await UserAPI.upsertUserPreference(
          USER_PREFERENCE_KEYS.emailUnsubscribedCategories,
          JSON.stringify(nextCategories)
        )
        setSuccess(
          nextEnabled
            ? 'You will receive daily and occasional emails.'
            : 'You will no longer receive daily and occasional emails.'
        )
      } catch (err: any) {
        setUnsubscribedCategories(previous)
        setError(err?.message ?? 'Failed to update email preferences')
      } finally {
        setIsSaving(false)
      }
    },
    [isSaving, unsubscribedCategories]
  )

  return (
    <section className="space-y-4">
      <div>
        <Heading level={2} className="text-lg font-semibold">
          Email preferences
        </Heading>
        <Text className="text-sm text-slate-500 dark:text-slate-400">Manage which emails you want to receive.</Text>
      </div>

      <div className="rounded-lg border border-gray-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
        <div className="border-b border-gray-200 px-6 py-4 dark:border-slate-700">
          <Text className="text-sm font-semibold">Notifications</Text>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-slate-700">
          <Field className="px-6 py-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-4">
                <Label className="min-w-0 shrink">Daily & occasional emails</Label>
                <div className="shrink-0">
                  <Switch
                    checked={isSubscribedToNotification}
                    onChange={handleToggleNotification}
                    disabled={isSaving}
                    color="indigo"
                  />
                </div>
              </div>
              <Description className="max-w-none">
                Turn this off to unsubscribe from receive daily and occasional emails.
              </Description>
            </div>
          </Field>
        </div>

        {error && <ErrorBanner message={error} className="mx-6 mb-4" />}
        {success && <ErrorBanner message={success} variant="success" className="mx-6 mb-4" />}
      </div>
    </section>
  )
}

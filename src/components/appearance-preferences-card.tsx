'use client'

import { UserAPI } from '@/lib/api/user.api'
import { USER_PREFERENCE_KEYS } from '@/lib/user/preferences-keys'
import { Description, ErrorBanner, Field, Heading, Label, Listbox, ListboxLabel, ListboxOption, Text } from '@/ui-kit'
import { useTheme } from 'next-themes'
import { useCallback, useEffect, useRef, useState } from 'react'

type ThemePreference = 'system' | 'light' | 'dark'

interface AppearancePreferencesCardProps {
  initialTheme: ThemePreference
}

export function AppearancePreferencesCard({ initialTheme }: AppearancePreferencesCardProps) {
  const { setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const appliedThemeRef = useRef<ThemePreference | null>(null)
  const hasInitializedRef = useRef(false)
  const [currentTheme, setCurrentTheme] = useState<ThemePreference>(initialTheme)

  useEffect(() => {
    setMounted(true)
  }, [])

  const selectedTheme = currentTheme

  useEffect(() => {
    if (!mounted) return
    if (hasInitializedRef.current) return
    hasInitializedRef.current = true
    appliedThemeRef.current = initialTheme
    setCurrentTheme(initialTheme)
    setTheme(initialTheme)
  }, [initialTheme, mounted, setTheme])

  const handleThemeChange = useCallback(
    async (nextTheme: string) => {
      if (isSaving) return

      const normalized: ThemePreference = nextTheme === 'light' || nextTheme === 'dark' ? nextTheme : 'system'
      appliedThemeRef.current = normalized
      setCurrentTheme(normalized)
      setTheme(normalized)
      setIsSaving(true)
      setError(null)

      try {
        await UserAPI.upsertUserPreference(USER_PREFERENCE_KEYS.themePreference, normalized)
      } catch (err: any) {
        setError(err?.message ?? 'Failed to update theme preference')
      } finally {
        setIsSaving(false)
      }
    },
    [isSaving, setTheme]
  )

  return (
    <section className="space-y-4">
      <div>
        <Heading level={2} className="text-lg font-semibold">
          Appearance
        </Heading>
        <Text className="text-sm text-slate-500 dark:text-slate-400">Customize how the app looks.</Text>
      </div>

      <div className="rounded-lg border border-gray-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
        <div className="border-b border-gray-200 px-6 py-4 dark:border-slate-700">
          <Text className="text-sm font-semibold">General</Text>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-slate-700">
          <Field className="px-6 py-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-4">
                <Label className="min-w-0 shrink">Theme</Label>
                <div className="shrink-0 sm:min-w-[180px]">
                  <Listbox<ThemePreference>
                    value={selectedTheme}
                    onChange={(next) => {
                      if (next != null) void handleThemeChange(next)
                    }}
                    disabled={!mounted || isSaving}
                    placeholder="Select theme"
                    className="w-full [&>span]:min-h-9 [&>span]:py-[calc(--spacing(1.5)-1px)]"
                  >
                    <ListboxOption value="system">
                      <ListboxLabel className="text-sm">System</ListboxLabel>
                    </ListboxOption>
                    <ListboxOption value="light">
                      <ListboxLabel className="text-sm">Light</ListboxLabel>
                    </ListboxOption>
                    <ListboxOption value="dark">
                      <ListboxLabel className="text-sm">Dark</ListboxLabel>
                    </ListboxOption>
                  </Listbox>
                </div>
              </div>
              <Description className="max-w-none">Choose how the app theme is applied.</Description>
            </div>
          </Field>
        </div>
        {error && <ErrorBanner message={error} className="mx-6 mb-4" />}
      </div>
    </section>
  )
}

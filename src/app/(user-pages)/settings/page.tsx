import { AppearancePreferencesCard } from '@/components/appearance-preferences-card'
import { User } from '@/components/auth/types'
import { EmailPreferencesCard } from '@/components/email-preferences-card'
import { ReasoningPersistencePreferencesCard } from '@/components/reasoning-persistence-preferences-card'
import { AuthAPI } from '@/lib/api/auth.api'
import { getBooleanPreference, getPreference } from '@/lib/user/preferences'
import { USER_PREFERENCE_KEYS } from '@/lib/user/preferences-keys'
import { Heading, Text } from '@/ui-kit'
import { redirect } from 'next/navigation'

async function getUser(): Promise<User | null> {
  const user = await AuthAPI.getUser()
  return user
}

export default async function SettingsPage() {
  const user = await getUser()
  if (!user) {
    redirect('/login')
  }

  const storedTheme = String(
    getPreference(user.preferences, USER_PREFERENCE_KEYS.themePreference, 'system') ?? 'system'
  )
  const initialTheme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'system'
  const initialReasoningPersistence =
    getBooleanPreference(user.preferences, USER_PREFERENCE_KEYS.reasoningPersistence, false) ?? false

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8">
        <Heading level={1} className="text-2xl font-bold">
          Preferences
        </Heading>
        <Text className="text-sm text-slate-500 dark:text-slate-400">Manage your app and email preferences.</Text>
      </div>

      <div className="space-y-10">
        <AppearancePreferencesCard initialTheme={initialTheme} />
        <ReasoningPersistencePreferencesCard initialEnabled={initialReasoningPersistence} />
        <EmailPreferencesCard preferences={user.preferences} />
      </div>
    </div>
  )
}

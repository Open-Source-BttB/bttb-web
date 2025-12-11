'use client'

import { UserInfoForm, userInfoFields } from '@/components/survey/survey-component'
import { useAuth } from '@/hooks'
import { Card } from '@/ui'
import { Heading, Text } from '@/ui-kit'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function CompleteProfilePage() {
  const router = useRouter()
  const { user, setUser } = useAuth()

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
  }, [user, router])

  if (!user) {
    return null
  }

  const handleComplete = () => {
    router.push('/agents')
  }

  return (
    <div className="min-h-screen bg-white px-4 py-12 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="mx-auto flex max-w-5xl justify-center">
        <Card className="w-full max-w-xl p-8">
          <div className="mb-6 text-center">
            <Heading level={1} className="mb-2 text-2xl font-semibold">
              Complete your profile
            </Heading>
            <Text className="text-slate-600 dark:text-slate-400">
              Tell us about yourself so we can personalize your experience.
            </Text>
          </div>

          <UserInfoForm
            userInfoFields={userInfoFields}
            user={user}
            onNext={handleComplete}
            onSuccess={(updatedUser) => setUser(updatedUser)}
          />
        </Card>
      </div>
    </div>
  )
}

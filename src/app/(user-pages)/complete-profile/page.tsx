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
        <UserInfoForm
          userInfoFields={userInfoFields}
          user={user}
          onNext={handleComplete}
          onSuccess={(updatedUser) => setUser(updatedUser)}
        />
      </div>
    </div>
  )
}

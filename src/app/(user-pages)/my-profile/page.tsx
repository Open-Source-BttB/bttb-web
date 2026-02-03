import ProfileForm from '@/components/auth/profile-form'
import { User } from '@/components/auth/types'
import { AuthAPI } from '@/lib/api/auth.api'
import { Heading, Text } from '@/ui-kit'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'
export const revalidate = 0

async function getUser(): Promise<User | null> {
  const user = await AuthAPI.getUser()
  return user
}

export default async function MyProfilePage() {
  const user = await getUser()
  if (!user) {
    redirect('/login')
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <Heading level={1} className="text-2xl font-bold">
          My profile
        </Heading>
        <Text className="text-sm text-slate-500 dark:text-slate-400">Update your personal information.</Text>
      </div>
      <ProfileForm user={user as User} />
    </div>
  )
}

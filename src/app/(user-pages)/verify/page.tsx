import { User } from '@/components/auth/types'
import { AuthAPI } from '@/lib/api/auth.api'
import { redirect } from 'next/navigation'

const REDIRECT_PATH_AFTER_VERIFY = '/agents'
export const dynamic = 'force-dynamic'
export const revalidate = 0

async function getUser(): Promise<User | null> {
  const user = await AuthAPI.getUser()
  return user
}

export default async function VerifyPage() {
  try {
    const user: User | null = await getUser()
    if (user) {
      if (!user.first_name && !user.last_name) {
        redirect('/complete-profile')
      }
    
      redirect(REDIRECT_PATH_AFTER_VERIFY)
    }

    throw new Error('User not found')
  } catch (error) {
    // Error will be caught by error.tsx boundary
    throw error
  }
}

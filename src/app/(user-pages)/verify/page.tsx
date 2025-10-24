import { User } from '@/components/auth/types'
import { AuthAPI } from '@/lib/api/auth.api'
import { redirect } from 'next/navigation'

async function getUser(): Promise<User | null> {
  const user = await AuthAPI.getUser()
  console.log('::: getUser', user)

  return user
}

export default async function VerifyPage() {
  try {
    const user: User | null = await getUser()
    console.log('::: user', user)

    if (user) {
      if (!user.first_name && !user.last_name) {
        redirect('/survey')
      }
      redirect('/workout')
    }

    throw new Error('User not found')
  } catch (error) {
    // Error will be caught by error.tsx boundary
    throw error
  }
}

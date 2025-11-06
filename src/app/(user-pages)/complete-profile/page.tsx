'use client'

import { useAuth } from '@/hooks'
import { AuthAPI } from '@/lib/api/auth.api'
import { UserAPI } from '@/lib/api/user.api'
import { Heading } from '@/ui-kit'
import { Mail } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function CompleteProfilePage() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, setUser } = useAuth()

  useEffect(() => {
    if (!user) {
      router.push('/login')
    }
  }, [user, router])

  if (!user) {
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!firstName.trim() && !lastName.trim()) {
      setError('Please enter at least your first name or last name')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const updatedUser = await UserAPI.updateMyProfile({
        first_name: firstName.trim() || null,
        last_name: lastName.trim() || null,
        age: null,
        sex: null,
      })

      if (updatedUser) {
        // Update local user data
        setUser(updatedUser)

        // Redirect to chat
        router.push('/agents')
      } else {
        setError('Failed to update profile')
      }
    } catch (err) {
      console.error('Profile update error:', err)
      setError('An error occurred while updating your profile')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex h-full items-center justify-center bg-gradient-to-b from-white via-white to-gray-100 p-4 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md rounded-2xl border border-gray-500/60 bg-white/10 p-8 backdrop-blur-sm dark:border-gray-700/60 dark:bg-gray-800/10">
        <div className="mb-8 text-center">
          {/* <Bot className="w-16 h-16 text-gray-900 dark:text-white/80 mx-auto mb-4" /> */}
          <Heading className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Complete Your Profile</Heading>
          <p className="text-gray-600 dark:text-gray-300">Please tell us your name to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
              <input
                type="email"
                id="email"
                value={user.email}
                readOnly
                className="w-full cursor-not-allowed rounded-xl border border-gray-300/60 bg-gray-50/50 py-2 pr-4 pl-11 text-gray-700 dark:border-gray-700/60 dark:bg-gray-900/50 dark:text-gray-300"
              />
            </div>
          </div>

          <div>
            <label htmlFor="firstName" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              First Name
            </label>
            <input
              type="text"
              id="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full rounded-xl border border-gray-500/60 bg-white/10 px-4 py-2 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none dark:border-gray-700/60 dark:bg-gray-800/10 dark:text-white dark:placeholder-gray-400"
              placeholder="Enter your first name"
            />
          </div>

          <div>
            <label htmlFor="lastName" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Last Name
            </label>
            <input
              type="text"
              id="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full rounded-xl border border-gray-500/60 bg-white/10 px-4 py-2 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none dark:border-gray-700/60 dark:bg-gray-800/10 dark:text-white dark:placeholder-gray-400"
              placeholder="Enter your last name"
            />
          </div>

          {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 w-full rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            {isSubmitting ? 'Saving...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}

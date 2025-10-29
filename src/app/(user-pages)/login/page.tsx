'use client'

import { AuthAPI } from '@/lib/api/auth.api'
import { Utils } from '@/lib/utils'
import { getLoginErrorMessage } from '@/lib/utils/error-messages'
import { Banner, Spinner } from '@/ui'
import { Button, Field, Heading, Input, Label, Strong, Text } from '@/ui-kit'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'

function LoginContent() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const searchParams = useSearchParams()
  const [bannerMessage, setBannerMessage] = useState(getLoginErrorMessage(searchParams.get('reason')))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!Utils.isValidEmail(email)) {
      setError('Please enter a valid email address')
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      await AuthAPI.requestMagicLink(email)
      setSubmitted(true)
    } catch (error) {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-white via-white to-gray-200 p-4 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="mx-auto w-full max-w-md">
        {bannerMessage && (
          <div className="mb-4">
            <Banner message={bannerMessage} onClose={() => setBannerMessage(null)} />
          </div>
        )}

        <div className="rounded-2xl border border-gray-500/60 bg-white/10 p-8 backdrop-blur-sm dark:border-gray-700/60 dark:bg-gray-800/10">
          <div className="p-8">
            <Heading className="mb-8 text-center">Welcome to RallySite.ai</Heading>

            {submitted && !error ? (
              <div className="rounded-xl border border-gray-200/60 bg-gray-50/50 p-6 text-center dark:border-gray-700/60 dark:bg-gray-800/50">
                <Heading level={3}>Check your email</Heading>
                <Text className="text-lg"> We've sent a login link to</Text>
                <Strong>{email}</Strong>
                <Text className="text-lg"> Click the link in the email to sign in.</Text>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Field>
                  <Label>Enter your email to get started</Label>

                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    disabled={isLoading}
                    required
                  />
                </Field>

                {error && <Banner message={error} variant="error" />}

                <Button type="submit" disabled={isLoading || !email.trim()} className="w-full">
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <Spinner className="h-4 w-4" />
                      Sending...
                    </div>
                  ) : (
                    'Continue with Email'
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading...</div>}>
      <LoginContent />
    </Suspense>
  )
}

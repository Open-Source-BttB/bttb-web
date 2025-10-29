'use client'
import { authenticatedContent, nonAuthenticatedContent } from '@/data'
import { useAuth } from '@/hooks'
import { AuthAPI, MagicLinkResponse } from '@/lib/api/auth.api'
import { Banner, Card, Spinner } from '@/ui'
import { Button, ErrorMessage, Field, Heading, Input, InputGroup, Link, Text } from '@/ui-kit'
import { EnvelopeIcon } from '@heroicons/react/24/outline'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface CallToActionProps {
  variant?: 'default' | 'hero'
}

export default function CallToAction({ variant = 'default' }: CallToActionProps) {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || isLoading) return

    setIsLoading(true)
    setError(null)
    const result: MagicLinkResponse = await AuthAPI.requestMagicLink(email)

    if (result.success) {
      router.push(`/confirmation?email=${encodeURIComponent(email)}`)
    } else {
      setError(result.message)
    }
    setIsLoading(false)
  }

  if (isAuthenticated) {
    if (variant === 'hero') {
      return (
        <div className="text-center">
          <Button href="/workout">{authenticatedContent.ctaTitle}</Button>
        </div>
      )
    }
    return (
      //   <div className="mx-auto max-w-md rounded-2xl border border-gray-400 bg-white/10 p-6 backdrop-blur-sm dark:border-gray-600 dark:bg-gray-800/10">
      //     <p className="mb-4 text-gray-700 dark:text-gray-300">Welcome back! Continue with RALLYSITE.ai</p>
      //     <Link
      //       href="/workout"
      //       className="flex max-w-sm items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
      //     >
      //       Continue to Workout
      //       <ArrowRight className="h-5 w-5" />
      //     </Link>
      //   </div>

      <Card className="mx-auto max-w-md border-blue-200 bg-blue-50 p-6">
        <div className="text-center">
          <Heading level={2} className="mb-3 text-xl font-semibold text-blue-900">
            {authenticatedContent.title}
          </Heading>
          <Text className="mb-4 text-blue-700">{authenticatedContent.description}</Text>
          <Button href="/workout">{authenticatedContent.ctaTitle}</Button>
        </div>
      </Card>
    )
  }

  if (variant === 'hero') {
    return (
      <div className="mx-auto w-full max-w-xl text-center">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field>
            <InputGroup>
              <EnvelopeIcon className="h-5 w-5" />
              <Input
                name="email"
                type="email"
                placeholder="Enter your email address"
                aria-label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </InputGroup>

            {error && <ErrorMessage className="text-left">{error}</ErrorMessage>}

            <Button type="submit" className="mt-3" disabled={isLoading || !email.trim()}>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Spinner /> Sending...
                </div>
              ) : (
                nonAuthenticatedContent.ctaTitle
              )}
            </Button>
          </Field>
        </form>
      </div>
    )
  }

  return (
    <Card className="mx-auto max-w-md border-2 border-gray-200 bg-white p-6">
      <div className="text-center">
        <Heading level={2} className="mb-3 text-xl font-semibold text-gray-900">
          {nonAuthenticatedContent.title}
        </Heading>
        <Text className="mb-6 text-gray-600">{nonAuthenticatedContent.description}</Text>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field>
            <InputGroup>
              <EnvelopeIcon className="h-5 w-5" />
              <Input
                name="email"
                type="email"
                placeholder="Enter your email address"
                aria-label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </InputGroup>

            {error && <ErrorMessage className="text-left">{error}</ErrorMessage>}

            <Button type="submit" className="mt-3" disabled={isLoading || !email.trim()}>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Spinner /> Sending...
                </div>
              ) : (
                nonAuthenticatedContent.ctaTitle
              )}
            </Button>
          </Field>
        </form>
      </div>
    </Card>
  )
}

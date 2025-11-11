'use client'

import { AuthAPI } from '@/lib/api/auth.api'
import { Card } from '@/ui'
import { Button, Heading, Text } from '@/ui-kit'
import { ArrowLeft, Clock, Mail, RefreshCw } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'

function ConfirmationContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''
  const [isResending, setIsResending] = useState(false)
  const [resendStatus, setResendStatus] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const handleResend = async () => {
    setIsResending(true)
    setResendStatus(null)
    try {
      const result = await AuthAPI.requestMagicLink(email)
      if (result.success) {
        setResendStatus({ message: '✔️ Magic link resent successfully!', type: 'success' })
      } else {
        setResendStatus({ message: result.message, type: 'error' })
      }
    } catch (error) {
      setResendStatus({
        message: error instanceof Error ? error.message : 'An unexpected error occurred',
        type: 'error',
      })
    } finally {
      setIsResending(false)
    }
  }

  const handleGoBack = () => {
    router.push('/')
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-white via-white to-gray-100 p-4 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="mx-auto w-full max-w-md">
        <Card className="p-6">
          <div className="p-8 text-center">
            <div className="mb-6">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
                <Mail className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <Heading level={1} className="mb-2 font-bold">
                ✔️ Magic Link Sent!
              </Heading>
              <Text className="mb-4 text-gray-700 dark:text-gray-300">
                We've sent a sign-in link to <span className="font-semibold">{email}</span>
              </Text>
              <Text className="flex items-start text-sm text-gray-600 dark:text-gray-400">
                <Clock /> It might take a few minutes to arrive. Be sure to check your spam folder!
              </Text>
            </div>

            <div className="mb-4 flex flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={handleResend} disabled={isResending} className="flex items-center justify-center gap-2">
                <RefreshCw className={`h-4 w-4 ${isResending ? 'animate-spin' : ''}`} />
                {isResending ? 'Sending...' : 'Resend Email'}
              </Button>
              <Button onClick={handleGoBack} className="flex items-center justify-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </Button>
            </div>

            {resendStatus && (
              <div className="mt-4">
                <Text
                  className={`text-sm ${
                    resendStatus.type === 'success'
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {resendStatus.message}
                </Text>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ConfirmationContent />
    </Suspense>
  )
}

'use client'

import { useRouter } from 'next/navigation'

export function RetryButton({ message }: { message?: string }) {
  const router = useRouter()

  return (
    <div className="py-12 text-center">
      <p className="text-red-500 dark:text-red-400">{message || 'Failed to load data'}</p>
      <button
        onClick={() => router.refresh()}
        className="mt-4 rounded-lg bg-gray-200 px-4 py-2 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
      >
        Try Again
      </button>
    </div>
  )
}

'use client'

import { Card } from '@/ui'
import { Heading } from '@/ui-kit'

function Bar({ className = '' }: { className?: string }) {
  return <div className={`h-4 rounded bg-gray-200 ${className}`} />
}

function StepSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
      <div className="space-y-2">
        <Bar className="h-5 w-2/3" />
        <Bar className="w-5/6" />
      </div>
    </div>
  )
}

export default function WorkoutSkeleton() {
  return (
    <div className="max-w-ful mx-auto sm:max-w-2xl">
      <div className="animate-pulse">
        {/* Header */}
        {/* <div className="sticky top-0 z-10 bg-gradient-to-r from-gray-400 to-gray-200 pb-4 text-white">
          <div className="px-6 py-4">
            <Heading level={2} className="text-2xl font-semibold text-white">
              &nbsp;
            </Heading>
            <div className="mt-2 h-6 w-1/3 rounded bg-white/30" />
          </div>
        </div> */}

        {/* Steps */}
        <div className="mx-auto max-w-3xl py-12">
          {/* Step selector skeleton */}
          <Card className="space-y-6 p-8 shadow-lg">
            <div className="space-y-2">
              <Bar className="h-6 w-1/3" />
              <Bar className="w-2/3" />
            </div>

            <div className="space-y-3">
              <StepSkeleton />
              <StepSkeleton />
              <StepSkeleton />
            </div>

            <div className="flex justify-end">
              <div className="h-10 w-36 rounded bg-gray-300" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

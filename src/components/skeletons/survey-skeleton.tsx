'use client'

import { Card } from '@/ui'
import { Heading } from '@/ui-kit'

function Bar({ className = '' }: { className?: string }) {
  return <div className={`h-4 rounded bg-gray-200 ${className}`} />
}

function RadioSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2">
      <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
      <Bar className="w-2/3" />
    </div>
  )
}

export default function SurveySkeleton() {
  return (
    <div className="max-w-ful mx-auto sm:max-w-2xl">
      <div className="animate-pulse space-y-6 py-10">
        {/* <Card className="mx-auto max-w-md p-6">
          <div className="mb-6 text-center">
            <Heading level={2} className="mb-2 text-xl font-semibold text-gray-900">
              &nbsp;
            </Heading>
            <Bar className="mx-auto h-5 w-2/3" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Bar className="h-10" />
            <Bar className="h-10" />
          </div>

          <div className="mt-4">
            <Bar className="h-10" />
          </div>

          <div className="mt-4 space-y-3">
            <RadioSkeleton />
            <RadioSkeleton />
            <RadioSkeleton />
          </div>

          <Bar className="mx-auto mt-6 h-10 w-full" />
        </Card> */}

        <Card className="mx-auto max-w-md p-6">
          <Bar className="mb-4 h-5 w-1/5" />
          <Bar className="mb-2 h-6 w-5/6" />
          <div className="space-y-2 pt-2">
            <RadioSkeleton />
            <RadioSkeleton />
            <RadioSkeleton />
            <RadioSkeleton />
          </div>
          <Bar className="mx-auto mt-6 h-10 w-full" />
        </Card>
      </div>
    </div>
  )
}

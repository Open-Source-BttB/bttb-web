import { Card } from '@/components/ui'
import { Heading, Text } from '@/ui-kit'
import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

export default function DummyStripeIntegrationPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/admin/integrations"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
      >
        <ArrowLeftIcon className="h-4 w-4" aria-hidden />
        Back to Integrations
      </Link>
      <Card className="p-8 text-center">
        <Heading level={2} className="mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100">
          Stripe
        </Heading>
        <Text className="text-slate-500 dark:text-slate-400">This integration is coming soon.</Text>
      </Card>
    </div>
  )
}

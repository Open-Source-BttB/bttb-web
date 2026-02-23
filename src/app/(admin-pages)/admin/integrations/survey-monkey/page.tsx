import { SurveyMonkeySettings } from '@/components/integrations/survey-monkey'
import { Heading, Text } from '@/ui-kit'
import Link from 'next/link'
import { ArrowLeftIcon, ChartBarSquareIcon } from '@heroicons/react/24/outline'

export default function SurveyMonkeyIntegrationPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/admin/integrations"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
      >
        <ArrowLeftIcon className="h-4 w-4" aria-hidden />
        Back to Integrations
      </Link>

      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-rose-100 dark:bg-rose-900/30">
          <ChartBarSquareIcon className="h-6 w-6 text-rose-600 dark:text-rose-400" aria-hidden />
        </div>
        <div>
          <Heading level={1} className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Survey Monkey
          </Heading>
          <Text className="text-slate-500 dark:text-slate-400">
            Organization config and available surveys
          </Text>
        </div>
      </div>

      <SurveyMonkeySettings />
    </div>
  )
}

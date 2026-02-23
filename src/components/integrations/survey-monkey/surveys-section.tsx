'use client'

import { Card } from '@/components/ui'
import type { SurveyMonkeySurvey } from '@/lib/api/integration.api'
import { Heading, Text } from '@/ui-kit'
import { ArrowPathIcon } from '@heroicons/react/24/outline'

interface Props {
  surveys: SurveyMonkeySurvey[]
  loading: boolean
  refreshing: boolean
  error: string | null
  onRefresh: () => void
}

function formatDate(iso: string): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function SurveysSection({ surveys, loading, refreshing, error, onRefresh }: Props) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Heading level={2} className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Available surveys
        </Heading>
        <div className="flex flex-wrap items-center gap-3">
          {surveys.length > 0 && surveys[0].modified_at && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: {formatDate(surveys[0].updated_at)}
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowPathIcon className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {loading && !surveys.length ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
      ) : error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : !surveys.length ? (
        <Text className="text-sm text-slate-500 dark:text-slate-400">
          No surveys found. Click Refresh to fetch from Survey Monkey.
        </Text>
      ) : (
        <ul className="space-y-3">
          {surveys.map((s) => (
            <li
              key={s.id}
              className="rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
            >
              <p className="font-medium text-slate-900 dark:text-slate-100">{s.survey_name || 'Untitled'}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                ID: {s.survey_id}
                {s.modified_at ? ` · Modified: ${formatDate(s.modified_at)}` : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

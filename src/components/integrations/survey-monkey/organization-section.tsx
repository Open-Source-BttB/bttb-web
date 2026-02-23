'use client'

import { Card } from '@/components/ui'
import type { SurveyMonkeyOrganization } from '@/lib/api/integration.api'
import { Heading, Text } from '@/ui-kit'
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { CopyableField } from './copyable-field'

interface Props {
  data: SurveyMonkeyOrganization | null
  loading: boolean
  error: string | null
}

function formatDate(iso: string): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function OrganizationSection({ data, loading, error }: Props) {
  const [expanded, setExpanded] = useState(false)

  const handleToggle = () => setExpanded((prev) => !prev)

  if (loading) {
    return (
      <Card className="p-6">
        <Heading level={2} className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Organization
        </Heading>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Loading…</p>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="p-6">
        <button
          type="button"
          onClick={handleToggle}
          className="flex w-full items-center justify-between text-left"
          aria-expanded={expanded}
        >
          <Heading level={2} className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Organization
          </Heading>
          {expanded ? (
            <ChevronUpIcon className="h-5 w-5 text-slate-500" aria-hidden />
          ) : (
            <ChevronDownIcon className="h-5 w-5 text-slate-500" aria-hidden />
          )}
        </button>
        {expanded && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="p-6">
        <button
          type="button"
          onClick={handleToggle}
          className="flex w-full items-center justify-between text-left"
          aria-expanded={expanded}
        >
          <Heading level={2} className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Organization
          </Heading>
          {expanded ? (
            <ChevronUpIcon className="h-5 w-5 text-slate-500" aria-hidden />
          ) : (
            <ChevronDownIcon className="h-5 w-5 text-slate-500" aria-hidden />
          )}
        </button>
        {expanded && <Text className="mt-4 text-sm text-slate-500 dark:text-slate-400">No organization data.</Text>}
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <button
        type="button"
        onClick={handleToggle}
        className="flex w-full items-center justify-between text-left"
        aria-expanded={expanded}
      >
        <div>
          <Heading level={2} className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Organization
          </Heading>
          {!expanded && (
            <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {data.organization} · {data.app_name}
            </Text>
          )}
        </div>
        {expanded ? (
          <ChevronUpIcon className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
        ) : (
          <ChevronDownIcon className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
        )}
      </button>

      {expanded && (
        <>
          <Text className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Read-only configuration. Use the copy icon to copy values.
          </Text>
          <div className="mt-4 grid gap-4 sm:grid-cols-1">
            <CopyableField label="Organization" value={data.organization} />
            <CopyableField label="App name" value={data.app_name} />
            <CopyableField label="Client ID" value={data.client_id} />
            <CopyableField label="API base URL" value={data.api_base_url} />
            {/* <CopyableField label="Active" value={data.is_active ? 'Yes' : 'No'} /> */}
          </div>
        </>
      )}
    </Card>
  )
}

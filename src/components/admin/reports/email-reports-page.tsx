'use client'

import { EmailReportDashboard } from '@/components/admin/emails/report'
import { Spinner } from '@/components/ui'
import type { EmailItem } from '@/lib/api/email-types'
import { EmailAPI, getEmailApiErrorMessage } from '@/lib/api/email.api'
import { getLegacySystemEmailDisplayName, isLegacySystemEmail, partitionEmailsByLegacy } from '@/lib/utils/legacy-system-email'
import { Combobox, ComboboxDescription, ComboboxLabel, ComboboxOption, Heading, Text } from '@/ui-kit'
import { ArrowLeftIcon, ChartBarSquareIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

export function emailReportHref(campaignId: string): string {
  return `/admin/reports/emails?campaignId=${encodeURIComponent(campaignId)}`
}

type CampaignOption = Pick<EmailItem, 'id' | 'name' | 'subject' | 'lastSentAt'> & {
  displayName: string
  isLegacy: boolean
}

const EMPTY_CAMPAIGN: CampaignOption = {
  id: '',
  name: '',
  subject: '',
  displayName: '',
  isLegacy: false,
}

function LegacyCampaignBadge() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-slate-600 uppercase group-data-focus/option:bg-white/20 group-data-focus/option:text-white dark:bg-slate-700 dark:text-slate-300">
      Legacy
    </span>
  )
}

function formatLastSent(at?: string) {
  if (!at) return null
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(at))
}

export function EmailReportsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const campaignIdFromUrl = searchParams.get('campaignId')

  const [campaigns, setCampaigns] = useState<EmailItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const list = await EmailAPI.list()
      setCampaigns(list)
    } catch (e) {
      setError(getEmailApiErrorMessage(e, 'Failed to load campaigns.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (loading || !campaignIdFromUrl) return
    if (campaigns.some((c) => c.id === campaignIdFromUrl)) {
      setSelectedId(campaignIdFromUrl)
    }
  }, [campaignIdFromUrl, campaigns, loading])

  const handleCampaignChange = useCallback(
    (option: CampaignOption | null) => {
      const id = option?.id ? option.id : null
      setSelectedId(id)

      const params = new URLSearchParams(searchParams.toString())
      if (id) {
        params.set('campaignId', id)
      } else {
        params.delete('campaignId')
      }
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams]
  )

  const sortedCampaigns = useMemo(() => {
    const sortByLastSent = (a: EmailItem, b: EmailItem) => {
      const aDate = a.lastSentAt ? new Date(a.lastSentAt).getTime() : 0
      const bDate = b.lastSentAt ? new Date(b.lastSentAt).getTime() : 0
      return bDate - aDate
    }

    const { regular, legacy } = partitionEmailsByLegacy(campaigns)

    return [...regular.toSorted(sortByLastSent), ...legacy.toSorted(sortByLastSent)]
  }, [campaigns])

  const campaignOptions = useMemo<CampaignOption[]>(
    () =>
      sortedCampaigns.map(({ id, name, subject, lastSentAt }) => ({
        id,
        name,
        subject,
        lastSentAt,
        displayName: getLegacySystemEmailDisplayName(name),
        isLegacy: isLegacySystemEmail(name),
      })),
    [sortedCampaigns]
  )

  const selectedCampaign = campaigns.find((c) => c.id === selectedId) ?? null
  const selectedOption = campaignOptions.find((c) => c.id === selectedId) ?? EMPTY_CAMPAIGN

  return (
    <div className="box-border flex min-h-0 flex-1 flex-col overflow-hidden">
      {error && (
        <div className="mb-3 shrink-0 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
          {error}
          <button type="button" onClick={() => setError(null)} className="ml-2 font-medium underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Top toolbar — fixed; does not scroll with report content */}
      <header className="mb-3 shrink-0 space-y-3 px-4 pt-3 sm:px-6 lg:px-16 lg:pt-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/reports"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
            aria-label="Back to reports hub"
            title="Back"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </Link>
          <Heading level={2} className="min-w-0 text-lg font-semibold text-slate-900 dark:text-slate-100">
            Email Reports
          </Heading>
        </div>

        <div className="w-full min-w-0 sm:max-w-md">
          <div className="relative">
            <Combobox<CampaignOption>
              aria-label="Select campaign"
              placeholder={loading ? 'Loading campaigns…' : 'Select a campaign…'}
              options={campaignOptions}
              value={selectedOption}
              disabled={loading}
              className={loading ? '[&_input]:pl-10 sm:[&_input]:pl-9' : undefined}
              onChange={handleCampaignChange}
              displayValue={(option) => (option?.id ? option.displayName : '')}
              filter={(option, query) => {
                const q = query.toLowerCase()
                return (
                  option.displayName.toLowerCase().includes(q) ||
                  option.name.toLowerCase().includes(q) ||
                  option.subject.toLowerCase().includes(q)
                )
              }}
              emptyMessage={loading ? 'Loading campaigns…' : 'No matching campaign.'}
            >
              {(campaign) => (
                <ComboboxOption key={campaign.id} value={campaign}>
                  <ComboboxLabel className="flex min-w-0 items-center gap-2">
                    {campaign.isLegacy && <LegacyCampaignBadge />}
                    <span className="min-w-0 truncate">{campaign.displayName}</span>
                  </ComboboxLabel>
                  {formatLastSent(campaign.lastSentAt) && (
                    <span className="ml-auto shrink-0 text-xs text-zinc-500 group-data-focus/option:text-white dark:text-zinc-400">
                      {formatLastSent(campaign.lastSentAt)}
                    </span>
                  )}
                  <ComboboxDescription>{campaign.subject || 'No subject'}</ComboboxDescription>
                </ComboboxOption>
              )}
            </Combobox>
            {loading && (
              <div
                className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 sm:left-2.5"
                aria-hidden
              >
                <Spinner className="h-4 w-4 text-indigo-500 dark:text-indigo-500" />
              </div>
            )}
          </div>
          <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Search by campaign name or subject to view its report.
          </Text>
        </div>
      </header>

      {/* Report content — sole vertical scroll container */}
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pb-6 sm:px-6 lg:px-16">
        {selectedId && selectedCampaign ? (
          <EmailReportDashboard
            emailId={selectedId}
            campaign={{
              name: getLegacySystemEmailDisplayName(selectedCampaign.name),
              subject: selectedCampaign.subject,
              lastSentAt: selectedCampaign.lastSentAt,
            }}
          />
        ) : (
          <div className="flex min-h-[12rem] items-center justify-center py-12">
            <div className="text-center">
              <ChartBarSquareIcon className="mx-auto mb-3 h-12 w-12 text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Select a campaign to view its report</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

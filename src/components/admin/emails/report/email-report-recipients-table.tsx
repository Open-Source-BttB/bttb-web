'use client'

import { Spinner } from '@/components/ui'
import type { RecipientFilter, RecipientLinkStat, RecipientStat } from '@/lib/api/email-report-types'
import { formatReportCount, reportTableNumberClass } from '@/lib/utils/format-report-number'
import { getRecipientsSummary } from '@/lib/utils/recipients-summary'
import {
  Badge,
  Button,
  Field,
  Input,
  InputGroup,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/ui-kit'
import { ChevronDownIcon, ChevronRightIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { format } from 'date-fns'
import { Fragment, useCallback, useState } from 'react'

const RECIPIENT_FILTERS: { value: RecipientFilter; label: string }[] = [
  { value: 'opened', label: 'Opened' },
  { value: 'clicked', label: 'Clicked' },
  { value: 'bounced', label: 'Bounced' },
  { value: 'complained', label: 'Complained' },
  { value: 'notopened', label: 'Not Opened' },
]

interface EmailReportRecipientsTableProps {
  recipients: RecipientStat[]
  recipientsTotal: number
  recipientsPageSize: number
  recipientsTotalPages: number
  recipientsLoading: boolean
  page: number
  hasNextPage: boolean
  recipientFilter: RecipientFilter | null
  recipientSearch: string
  onRecipientFilterChange: (filter: RecipientFilter | null) => void
  onRecipientSearchChange: (search: string) => void
  onPageChange: (page: number) => void
  fetchRecipientLinks: (sendId: number) => Promise<RecipientLinkStat[]>
}

const STATUS_COLORS: Record<string, 'green' | 'blue' | 'amber' | 'red' | 'zinc'> = {
  sent: 'green',
  delivered: 'blue',
  pending: 'amber',
  sending: 'amber',
  failed: 'red',
  bounced: 'red',
}

function fmtDate(val?: string): string {
  if (!val) return '—'
  return format(new Date(val), 'MMM d, HH:mm')
}

function filterChipClass(active: boolean): string {
  return active
    ? 'rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-medium text-white dark:bg-indigo-500'
    : 'rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
}

function RecipientLinkDetail({ links, loading }: { links: RecipientLinkStat[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 px-4 py-3">
        <Spinner className="h-4 w-4" />
        <span className="text-xs text-slate-500 dark:text-slate-400">Loading links…</span>
      </div>
    )
  }

  if (links.length === 0) {
    return (
      <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">No tracked links for this recipient.</div>
    )
  }

  return (
    <div className="px-4 py-2">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-slate-500 dark:text-slate-400">
            <th className="pb-1.5 text-left font-medium">Link</th>
            <th className="pb-1.5 text-right font-medium">Clicks</th>
            <th className="pb-1.5 text-right font-medium">Last Click</th>
          </tr>
        </thead>
        <tbody>
          {links.map((link, idx) => (
            <tr key={idx} className="border-t border-gray-100 dark:border-slate-700/50">
              <td className="max-w-[300px] truncate py-1.5">
                <span className="inline-flex items-center gap-1.5">
                  {link.isAuth && (
                    <Badge color="amber" className="text-[10px]">
                      auth
                    </Badge>
                  )}
                  <span className="truncate text-slate-700 dark:text-slate-300" title={link.url}>
                    {link.url}
                  </span>
                </span>
              </td>
              <td className={clsx('py-1.5 text-right text-slate-700 dark:text-slate-300', reportTableNumberClass)}>
                {formatReportCount(link.clickCount)}
              </td>
              <td className="py-1.5 text-right text-slate-500 dark:text-slate-400">
                {link.lastClick ? fmtDate(link.lastClick) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RecipientsSummaryBar({
  page,
  pageSize,
  rowCount,
  total,
  filter,
  search,
  loading,
}: {
  page: number
  pageSize: number
  rowCount: number
  total: number
  filter: RecipientFilter | null
  search: string
  loading: boolean
}) {
  const { primary, secondary } = getRecipientsSummary({
    page,
    pageSize,
    rowCount,
    total,
    filter,
    search,
  })

  return (
    <div
      className="rounded-md border border-gray-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/80"
      role="status"
      aria-live="polite"
    >
      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{primary}</p>
      {secondary && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{secondary}</p>}
      {loading && <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Updating…</p>}
    </div>
  )
}

export function EmailReportRecipientsTable({
  recipients,
  recipientsTotal,
  recipientsPageSize,
  recipientsTotalPages,
  recipientsLoading,
  page,
  hasNextPage,
  recipientFilter,
  recipientSearch,
  onRecipientFilterChange,
  onRecipientSearchChange,
  onPageChange,
  fetchRecipientLinks,
}: EmailReportRecipientsTableProps) {
  const [expandedSendId, setExpandedSendId] = useState<number | null>(null)
  const [recipientLinks, setRecipientLinks] = useState<RecipientLinkStat[]>([])
  const [linksLoading, setLinksLoading] = useState(false)

  const handleToggleLinks = useCallback(
    async (sendId: number) => {
      if (expandedSendId === sendId) {
        setExpandedSendId(null)
        setRecipientLinks([])
        return
      }
      setExpandedSendId(sendId)
      setLinksLoading(true)
      const links = await fetchRecipientLinks(sendId)
      setRecipientLinks(links)
      setLinksLoading(false)
    },
    [expandedSendId, fetchRecipientLinks]
  )

  const showInitialLoader = recipientsLoading && recipients.length === 0

  return (
    <div className="space-y-3">
      <Field className="w-full max-w-sm">
        <div className="relative w-full">
          <InputGroup className={clsx(recipientSearch.length > 0 && '[&_input]:pr-10 sm:[&_input]:pr-10')}>
            <MagnifyingGlassIcon data-slot="icon" className="size-4" aria-hidden />
            <Input
              type="text"
              value={recipientSearch}
              onChange={(e) => onRecipientSearchChange(e.target.value)}
              placeholder="Search by email address…"
              aria-label="Search recipients by email address"
              autoComplete="off"
            />
          </InputGroup>
          {recipientSearch.length > 0 && (
            <Button
              plain
              type="button"
              onClick={() => onRecipientSearchChange('')}
              className="!absolute !inset-y-0 !right-0 z-20 !my-0 flex w-9 min-w-9 items-center justify-center !px-0"
              aria-label="Clear search"
            >
              <XMarkIcon data-slot="icon" className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Filter:</span>
        <button
          type="button"
          onClick={() => onRecipientFilterChange(null)}
          className={filterChipClass(!recipientFilter)}
        >
          All
        </button>
        {RECIPIENT_FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => onRecipientFilterChange(recipientFilter === value ? null : value)}
            className={filterChipClass(recipientFilter === value)}
          >
            {label}
          </button>
        ))}
      </div>

      <RecipientsSummaryBar
        page={page}
        pageSize={recipientsPageSize}
        rowCount={recipients.length}
        total={recipientsTotal}
        filter={recipientFilter}
        search={recipientSearch}
        loading={recipientsLoading && recipients.length > 0}
      />

      {showInitialLoader ? (
        <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-slate-50 py-8 dark:border-slate-700 dark:bg-slate-800">
          <div className="text-center">
            <Spinner className="mx-auto mb-2 h-6 w-6" />
            <p className="text-xs text-slate-500 dark:text-slate-400">Loading recipients…</p>
          </div>
        </div>
      ) : recipients.length > 0 ? (
        <div
          className={clsx(
            'min-w-0 overflow-hidden rounded-lg border border-gray-200 dark:border-slate-700',
            recipientsLoading && 'opacity-60'
          )}
        >
          <Table dense className="!mx-0 overscroll-contain">
            <TableHead>
              <TableRow>
                <TableHeader className="w-8" />
                <TableHeader>Recipient</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader className="text-right">Opens</TableHeader>
                <TableHeader className="text-right">Clicks</TableHeader>
                <TableHeader>Sent</TableHeader>
                <TableHeader>Delivered</TableHeader>
                <TableHeader>Bounced</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {recipients.map((r) => {
                const isExpanded = expandedSendId === r.emailSendId
                return (
                  <Fragment key={r.emailSendId}>
                    <TableRow
                      className={clsx(
                        'cursor-pointer transition-colors',
                        isExpanded ? 'bg-slate-50 dark:bg-slate-800/50' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      )}
                      onClick={() => handleToggleLinks(r.emailSendId)}
                    >
                      <TableCell className="w-8 pr-0 pl-3">
                        {isExpanded ? (
                          <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
                        ) : (
                          <ChevronRightIcon className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate font-medium">{r.toAddress}</TableCell>
                      <TableCell>
                        <Badge color={STATUS_COLORS[r.status] ?? 'zinc'}>{r.status}</Badge>
                      </TableCell>
                      <TableCell className={clsx('text-right', reportTableNumberClass)}>
                        <span className={r.openCount > 0 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}>
                          {formatReportCount(r.openCount)}
                        </span>
                      </TableCell>
                      <TableCell className={clsx('text-right', reportTableNumberClass)}>
                        <span className={r.clickCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}>
                          {formatReportCount(r.clickCount)}
                        </span>
                      </TableCell>
                      <TableCell>{fmtDate(r.sentAt)}</TableCell>
                      <TableCell>{fmtDate(r.deliveredAt)}</TableCell>
                      <TableCell>
                        {r.bouncedAt ? (
                          <span className="text-red-600 dark:text-red-400">
                            {fmtDate(r.bouncedAt)}
                            {r.bounceType && <span className="ml-1 text-xs text-slate-500">({r.bounceType})</span>}
                          </span>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                    </TableRow>
                    {isExpanded && (
                      <tr>
                        <td
                          colSpan={8}
                          className="border-b border-gray-100 bg-slate-50/50 p-0 dark:border-slate-700/50 dark:bg-slate-800/30"
                        >
                          <RecipientLinkDetail links={recipientLinks} loading={linksLoading} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </TableBody>
          </Table>
        </div>
      ) : null}

      {recipientsTotal > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Page {formatReportCount(page)} of {formatReportCount(recipientsTotalPages)}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || recipientsLoading}
              onClick={() => onPageChange(page - 1)}
              className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!hasNextPage || recipientsLoading}
              onClick={() => onPageChange(page + 1)}
              className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

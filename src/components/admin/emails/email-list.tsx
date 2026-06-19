'use client'

import type { EmailItem } from '@/lib/api/email-types'
import { CalendarDaysIcon, PlusIcon } from '@heroicons/react/16/solid'
import clsx from 'clsx'

interface EmailListProps {
  items: EmailItem[]
  selectedId: string | null
  loading: boolean
  onSelect: (id: string) => void
  onCreate: () => void
  showHeader?: boolean
}

const WEEKDAY_LETTERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function formatOrdinalDay(day: number): string {
  const mod100 = day % 100
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`

  const mod10 = day % 10
  if (mod10 === 1) return `${day}st`
  if (mod10 === 2) return `${day}nd`
  if (mod10 === 3) return `${day}rd`
  return `${day}th`
}

function formatScheduledDate(yyyyMmDd: string): string {
  try {
    const [y, m, d] = yyyyMmDd.split('-').map((n) => Number(n))
    if (!y || !m || !d) return yyyyMmDd
    const dt = new Date(Date.UTC(y, m - 1, d))
    const month = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(dt)
    return `${month} ${formatOrdinalDay(d)}`
  } catch {
    return yyyyMmDd
  }
}

function formatTimezoneShort(tz: string): string {
  try {
    const now = new Date()
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      timeZoneName: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(now)
    const short = parts.find((p) => p.type === 'timeZoneName')?.value?.trim()
    return short || tz
  } catch {
    return tz
  }
}

function summarizeSchedule(item: EmailItem): string {
  const schedule = item.schedule

  if (!schedule || schedule.type === 'none') return 'No schedule'

  if (schedule.type === 'one-time') {
    const date = schedule.scheduledDate?.trim()
    const time = schedule.scheduledTime?.trim()
    const tz = schedule.scheduledTimezone?.trim()

    const bits = [
      date ? formatScheduledDate(date) : null,
      time ? `@ ${time}` : null,
      tz ? formatTimezoneShort(tz) : null,
    ].filter(Boolean)

    return bits.length > 0 ? `One-time ${bits.join(' ')}` : 'One-time'
  }

  if (schedule.type === 'recurring') {
    const days = (schedule.recurringDays ?? [])
      .filter((d) => Number.isFinite(d) && d >= 0 && d <= 6)
      .sort((a, b) => a - b)
      .map((d) => WEEKDAY_LETTERS[d] ?? '')
      .filter(Boolean)

    const dayLabel = days.length > 0 ? days.join(' ') : 'No days'
    const time = schedule.recurringTime?.trim()
    const tz = schedule.recurringTimezone?.trim()

    const bits = [dayLabel, time ? `@ ${time}` : null, tz ? formatTimezoneShort(tz) : null].filter(Boolean)

    return bits.length > 0 ? `Recurring ${bits.join(' ')}` : 'Recurring'
  }

  return 'No schedule'
}

function joinMeta(parts: Array<string | null | undefined>): string {
  return parts
    .map((p) => p?.trim())
    .filter((p): p is string => Boolean(p))
    .join(' | ')
}

const SUPPRESSES_DAILY_LABEL =
  'Suppresses the default daily email on the days this email is scheduled to send'

function EmailRow({
  item,
  isSelected,
  onSelect,
  variant = 'default',
}: {
  item: EmailItem
  isSelected: boolean
  onSelect: (id: string) => void
  variant?: 'default' | 'suppressesDaily'
}) {
  const recipientLabel =
    item.recipients.mode === 'all'
      ? 'All users'
      : item.recipients.mode === 'list'
        ? item.recipients.listIds?.length
          ? `Lists (${item.recipients.listIds.length})`
          : 'Lists'
        : null

  const meta = joinMeta([summarizeSchedule(item), recipientLabel])

  return (
    <li key={item.id}>
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        className={clsx(
          'w-full border-b border-gray-200 px-4 py-3 text-left transition-colors dark:border-slate-700',
          isSelected
            ? [
                'relative',
                // Plain active surface (no gradient/ring)
                'bg-white dark:bg-slate-900',
                // Accent rail
                'before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-indigo-500',
                'dark:before:bg-indigo-400',
              ]
            : 'hover:bg-white/60 dark:hover:bg-slate-900/40'
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className="min-w-0 truncate text-sm font-medium text-slate-900 dark:text-slate-100"
              title={item.name}
            >
              {item.name}
            </span>
            {variant === 'suppressesDaily' && (
              <span
                className="inline-flex shrink-0 items-center rounded-md bg-[var(--color-brand)]/15 p-0.5 text-[var(--color-brand)] dark:bg-[var(--color-brand)]/20 dark:text-[var(--color-brand-300)]"
                title={SUPPRESSES_DAILY_LABEL}
              >
                <CalendarDaysIcon className="h-3.5 w-3.5" aria-hidden />
                <span className="sr-only">{SUPPRESSES_DAILY_LABEL}</span>
              </span>
            )}
          </div>
          <span className="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">{formatDate(item.updatedAt)}</span>
        </div>
        {meta && <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{meta}</div>}
      </button>
    </li>
  )
}

export function EmailList({ items, selectedId, loading, onSelect, onCreate, showHeader = true }: EmailListProps) {
  const dailySorted = items
    .filter((i) => i.isDailyEmail)
    .toSorted((a, b) => {
      const byCreated = b.createdAt.localeCompare(a.createdAt)
      if (byCreated !== 0) return byCreated
      return a.name.localeCompare(b.name)
    })

  const nonDailySorted = items
    .filter((i) => !i.isDailyEmail)
    .toSorted((a, b) => {
      const byCreated = b.createdAt.localeCompare(a.createdAt)
      if (byCreated !== 0) return byCreated
      return a.name.localeCompare(b.name)
    })

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      {showHeader && (
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-slate-700">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">Emails ({items.length})</span>
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            New
          </button>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">Loading…</p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">No emails yet.</p>
            <button
              type="button"
              onClick={onCreate}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              Create the first one
            </button>
          </div>
        ) : (
          <ul>
            {selectedId === '__new__' && (
              <li className="border-b border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-slate-700 dark:bg-emerald-900/15">
                <span className="text-sm font-medium text-emerald-800 dark:text-emerald-200">New email</span>
                <p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-300">Unsaved</p>
              </li>
            )}
            {dailySorted.map((item) => (
              <EmailRow
                key={item.id}
                item={item}
                isSelected={item.id === selectedId}
                onSelect={onSelect}
                variant="suppressesDaily"
              />
            ))}

            {nonDailySorted.map((item) => (
              <EmailRow key={item.id} item={item} isSelected={item.id === selectedId} onSelect={onSelect} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

'use client'

import type { EmailSchedule, ScheduleType } from '@/lib/api/email-types'
import clsx from 'clsx'
import { useMemo, useRef } from 'react'

interface EmailScheduleSectionProps {
  schedule: EmailSchedule
  onChange: (schedule: EmailSchedule) => void
}

const SCHEDULE_TYPES: { value: ScheduleType; label: string; description: string }[] = [
  { value: 'none', label: 'No Schedule', description: 'Send manually via the Send Now button in the preview mode' },
  { value: 'one-time', label: 'One-time', description: 'Send once at a specific date and time' },
  { value: 'recurring', label: 'Recurring', description: 'Send on selected days every week' },
]

const WEEKDAYS = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
]

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'America/Toronto',
  'America/Vancouver',
  'America/Sao_Paulo',
  'America/Argentina/Buenos_Aires',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Madrid',
  'Europe/Rome',
  'Europe/Amsterdam',
  'Europe/Bucharest',
  'Europe/Moscow',
  'Europe/Istanbul',
  'Africa/Cairo',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Bangkok',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Asia/Singapore',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Pacific/Auckland',
]

function formatTzLabel(tz: string): string {
  try {
    const now = new Date()
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      timeZoneName: 'shortOffset',
    })
    const parts = formatter.formatToParts(now)
    const offset = parts.find((p) => p.type === 'timeZoneName')?.value ?? ''
    const city = tz.split('/').pop()?.replace(/_/g, ' ') ?? tz
    return `${city} (${offset})`
  } catch {
    return tz
  }
}

function getBrowserTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (COMMON_TIMEZONES.includes(tz)) return tz
    return 'UTC'
  } catch {
    return 'UTC'
  }
}

export function EmailScheduleSection({ schedule, onChange }: EmailScheduleSectionProps) {
  const defaultTz = useMemo(() => getBrowserTimezone(), [])
  const oneTimeDateRef = useRef<HTMLInputElement>(null)
  const oneTimeTimeRef = useRef<HTMLInputElement>(null)
  const recurringTimeRef = useRef<HTMLInputElement>(null)

  const timezoneOptions = useMemo(() => COMMON_TIMEZONES.map((tz) => ({ value: tz, label: formatTzLabel(tz) })), [])

  function handleTypeChange(type: ScheduleType) {
    const base: EmailSchedule = { type }
    if (type === 'one-time') {
      base.scheduledDate = schedule.scheduledDate ?? ''
      base.scheduledTime = schedule.scheduledTime ?? '09:00'
      base.scheduledTimezone = schedule.scheduledTimezone ?? defaultTz
    }
    if (type === 'recurring') {
      base.recurringDays = schedule.recurringDays ?? []
      base.recurringTime = schedule.recurringTime ?? '09:00'
      base.recurringTimezone = schedule.recurringTimezone ?? defaultTz
    }
    onChange(base)
  }

  function handleDateChange(scheduledDate: string) {
    onChange({ ...schedule, scheduledDate })
  }

  function handleOneTimeTimeChange(scheduledTime: string) {
    onChange({ ...schedule, scheduledTime })
  }

  function handleOneTimeTimezoneChange(scheduledTimezone: string) {
    onChange({ ...schedule, scheduledTimezone })
  }

  function toggleDay(day: number) {
    const current = schedule.recurringDays ?? []
    const next = current.includes(day) ? current.filter((d) => d !== day) : [...current, day].sort((a, b) => a - b)
    onChange({ ...schedule, recurringDays: next })
  }

  function handleTimeChange(recurringTime: string) {
    onChange({ ...schedule, recurringTime })
  }

  function handleTimezoneChange(recurringTimezone: string) {
    onChange({ ...schedule, recurringTimezone })
  }

  function openNativePicker(ref: React.RefObject<HTMLInputElement | null>) {
    const el = ref.current as (HTMLInputElement & { showPicker?: () => void }) | null
    try {
      el?.showPicker?.()
    } catch {
      // Some browsers require stricter user activation; ignore and fall back to native behavior.
    }
  }

  return (
    <div className="space-y-4">
      {/* Type selector */}
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-gray-200 p-1 dark:border-slate-600">
        {SCHEDULE_TYPES.map((st) => (
          <button
            key={st.value}
            type="button"
            onClick={() => handleTypeChange(st.value)}
            className={clsx(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              schedule.type === st.value
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
            )}
          >
            {st.label}
          </button>
        ))}
      </div>

      {/* Type description */}
      {SCHEDULE_TYPES.find((st) => st.value === schedule.type) && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {SCHEDULE_TYPES.find((st) => st.value === schedule.type)!.description}
        </p>
      )}

      {/* Type-specific UI */}
      {schedule.type === 'one-time' && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Scheduled date</label>
            <input
              ref={oneTimeDateRef}
              type="date"
              value={schedule.scheduledDate ?? ''}
              onChange={(e) => handleDateChange(e.target.value)}
              onPointerDown={() => openNativePicker(oneTimeDateRef)}
              className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Send at time</label>
              <input
                ref={oneTimeTimeRef}
                type="time"
                value={schedule.scheduledTime ?? '09:00'}
                onChange={(e) => handleOneTimeTimeChange(e.target.value)}
                onPointerDown={() => openNativePicker(oneTimeTimeRef)}
                className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Timezone</label>
              <select
                value={schedule.scheduledTimezone ?? defaultTz}
                onChange={(e) => handleOneTimeTimezoneChange(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {schedule.type === 'recurring' && (
        <div className="space-y-4">
          {/* Day selection */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-600 dark:text-slate-400">Repeat on</label>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((wd) => {
                const selected = (schedule.recurringDays ?? []).includes(wd.value)
                return (
                  <button
                    key={wd.value}
                    type="button"
                    onClick={() => toggleDay(wd.value)}
                    className={clsx(
                      'flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium transition-colors',
                      selected
                        ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                        : 'border border-gray-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    )}
                  >
                    {wd.label}
                  </button>
                )
              })}
            </div>
            {(schedule.recurringDays ?? []).length === 0 && (
              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">Select at least one day.</p>
            )}
          </div>

          {/* Time & timezone */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Send at time</label>
              <input
                ref={recurringTimeRef}
                type="time"
                value={schedule.recurringTime ?? '09:00'}
                onChange={(e) => handleTimeChange(e.target.value)}
                onPointerDown={() => openNativePicker(recurringTimeRef)}
                className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Timezone</label>
              <select
                value={schedule.recurringTimezone ?? defaultTz}
                onChange={(e) => handleTimezoneChange(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

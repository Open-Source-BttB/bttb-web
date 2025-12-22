/**
 * Date and time utility functions using date-fns and date-fns-tz
 */

import { addDays, isAfter, isBefore, isSameDay, startOfDay } from 'date-fns'
import { formatInTimeZone, fromZonedTime, toZonedTime } from 'date-fns-tz'

/**
 * DateTimeUtils class for timezone-aware date operations
 *
 * @example
 * const ct = new DateTimeUtils('America/Chicago')
 * const today = ct.getToday() // "2024-01-15"
 * const formatted = ct.formatDate(new Date(), 'EEE, MMM d') // "Mon, Jan 15"
 */
export class DateTimeUtils {
  private timeZone: string

  constructor(timeZone: string = 'America/Chicago') {
    this.timeZone = timeZone
  }

  /**
   * Gets the current date in the instance's timezone as YYYY-MM-DD string
   * @returns Today's date as YYYY-MM-DD
   */
  getToday(): string {
    const now = new Date()
    return formatInTimeZone(now, this.timeZone, 'yyyy-MM-dd')
  }

  /**
   * Parses a YYYY-MM-DD string and returns a Date object representing midnight in the instance's timezone
   * @param day - Date string in YYYY-MM-DD format
   * @returns Date object representing the start of that day in the timezone
   *
   * Note: We need this because date-fns doesn't have a built-in way to parse a date string
   * and interpret it as midnight in a specific timezone (not local time)
   */
  parseDay(day: string): Date {
    const dateStr = day.includes('T') ? day.split('T')[0] : day
    const [year, month, dayOfMonth] = dateStr.split('-').map(Number)

    // Create date components representing midnight in the target timezone
    // fromZonedTime interprets these components as being in the target timezone
    const targetDate = new Date(year, month - 1, dayOfMonth, 0, 0, 0, 0)
    return fromZonedTime(targetDate, this.timeZone)
  }

  /**
   * Converts a Date to YYYY-MM-DD string in the instance's timezone
   * @param date - Date to convert
   * @returns Date string in YYYY-MM-DD format
   */
  toYmd(date: Date): string {
    return formatInTimeZone(date, this.timeZone, 'yyyy-MM-dd')
  }

  /**
   * Formats a date using a date-fns format string in the instance's timezone
   * @param date - Date to format (can be Date object or YYYY-MM-DD string)
   * @param formatStr - date-fns format string (e.g., 'EEE, MMM d', 'yyyy-MM-dd HH:mm:ss')
   * @returns Formatted date string
   */
  formatDate(date: Date | string, formatStr: string = 'EEE, MMM d'): string {
    const dateObj = typeof date === 'string' ? this.parseDay(date) : date
    return formatInTimeZone(dateObj, this.timeZone, formatStr)
  }

  /**
   * Formats a date-time using a date-fns format string in the instance's timezone
   * @param date - Date to format
   * @param formatStr - date-fns format string (defaults to 'yyyy-MM-dd · HH:mm:ss zzz')
   * @returns Formatted date-time string
   */
  formatDateTime(date: Date = new Date(), formatStr: string = 'yyyy-MM-dd · HH:mm:ss zzz'): string {
    return formatInTimeZone(date, this.timeZone, formatStr)
  }

  /**
   * Checks if a date is in the past (before today) in the instance's timezone
   * @param day - Date string in YYYY-MM-DD format or Date object
   * @returns True if the date is before today
   */
  isPast(day: string | Date): boolean {
    const date = typeof day === 'string' ? this.parseDay(day) : day
    const today = startOfDay(toZonedTime(new Date(), this.timeZone))
    const dayDate = startOfDay(toZonedTime(date, this.timeZone))
    return isBefore(dayDate, today)
  }

  /**
   * Checks if a date is today in the instance's timezone
   * @param day - Date string in YYYY-MM-DD format or Date object
   * @returns True if the date is today
   */
  isToday(day: string | Date): boolean {
    const date = typeof day === 'string' ? this.parseDay(day) : day
    const today = toZonedTime(new Date(), this.timeZone)
    const dayDate = toZonedTime(date, this.timeZone)
    return isSameDay(dayDate, today)
  }

  /**
   * Checks if a date is in the future (today or after today) in the instance's timezone
   * @param day - Date string in YYYY-MM-DD format or Date object
   * @returns True if the date is today or in the future
   */
  isFuture(day: string | Date): boolean {
    const date = typeof day === 'string' ? this.parseDay(day) : day
    const today = startOfDay(toZonedTime(new Date(), this.timeZone))
    const dayDate = startOfDay(toZonedTime(date, this.timeZone))
    return isAfter(dayDate, today) || isSameDay(dayDate, today)
  }

  /**
   * Adds days to a date in the instance's timezone
   * @param day - Date string in YYYY-MM-DD format or Date object
   * @param days - Number of days to add (can be negative)
   * @returns New date string in YYYY-MM-DD format
   */
  addDays(day: string | Date, days: number): string {
    const date = typeof day === 'string' ? this.parseDay(day) : day
    const zonedDate = toZonedTime(date, this.timeZone)
    const newDate = addDays(zonedDate, days)
    return formatInTimeZone(fromZonedTime(newDate, this.timeZone), this.timeZone, 'yyyy-MM-dd')
  }

  /**
   * Gets the timezone identifier used by this instance
   * @returns Timezone identifier (e.g., 'America/Chicago')
   */
  getTimeZone(): string {
    return this.timeZone
  }
}

/**
 * Options for formatting date-time in a specific timezone
 */
export interface FormatDateTimeOptions {
  /**
   * The timezone identifier (e.g., 'America/Chicago', 'America/New_York', 'UTC')
   * @default 'UTC'
   */
  timeZone?: string
  /**
   * The output format - a date-fns format string
   * @default 'yyyy-MM-dd · HH:mm:ss zzz'
   *
   * Common date-fns format tokens:
   * - 'zzz' - Short timezone name (e.g., EST, EDT, GMT+2)
   * - 'zzzz' - Long timezone name (e.g., Eastern Standard Time)
   * - 'XXX' - ISO 8601 timezone offset (e.g., -04:00)
   * - 'yyyy-MM-dd HH:mm:ss' - Standard date-time format
   */
  format?: string
}

/**
 * Formats a date in a specific timezone
 * @param date - The date to format (defaults to current date)
 * @param options - Optional configuration object with timeZone and format
 * @returns Formatted date-time string
 *
 * @example
 * // Using default format with timezone abbreviation
 * formatDateTimeInTimezone(date, { timeZone: 'America/New_York' })
 * // "2024-01-15 · 10:30:45 EST"
 *
 * // Using custom date-fns format strings
 * formatDateTimeInTimezone(date, { timeZone: 'America/New_York', format: 'yyyy-MM-dd HH:mm:ss zzz' })
 * // "2024-01-15 10:30:45 EST"
 *
 * formatDateTimeInTimezone(date, { timeZone: 'America/New_York', format: 'yyyy-MM-dd HH:mm:ss XXX' })
 * // "2024-01-15 10:30:45 -05:00"
 *
 * formatDateTimeInTimezone(date, { timeZone: 'Europe/Paris', format: 'yyyy-MM-dd HH:mm:ss zzz' })
 * // "2024-01-15 12:30:45 CET"
 */
export function formatDateTimeInTimezone(date: Date = new Date(), options: FormatDateTimeOptions = {}): string {
  const { timeZone = 'UTC', format = 'yyyy-MM-dd · HH:mm:ss zzz' } = options

  return formatInTimeZone(date, timeZone, format)
}

export function formatDateTimeInCentralTime(
  date: Date = new Date(),
  format: string = 'yyyy-MM-dd · HH:mm:ss zzz'
): string {
  return formatDateTimeInTimezone(date, {
    timeZone: 'America/Chicago',
    format,
  })
}

export function formatDateTimeInEasternTime(
  date: Date = new Date(),
  format: string = 'yyyy-MM-dd · HH:mm:ss zzz'
): string {
  return formatDateTimeInTimezone(date, {
    timeZone: 'America/New_York',
    format,
  })
}

export function formatDateTimeInPacificTime(
  date: Date = new Date(),
  format: string = 'yyyy-MM-dd · HH:mm:ss zzz'
): string {
  return formatDateTimeInTimezone(date, {
    timeZone: 'America/Los_Angeles',
    format,
  })
}

export function formatDateTimeInUTC(date: Date = new Date(), format: string = 'yyyy-MM-dd · HH:mm:ss zzz'): string {
  return formatDateTimeInTimezone(date, {
    timeZone: 'UTC',
    format,
  })
}

// Convenience instances for common timezones
export const centralTime = new DateTimeUtils('America/Chicago')
export const easternTime = new DateTimeUtils('America/New_York')
export const pacificTime = new DateTimeUtils('America/Los_Angeles')
export const utc = new DateTimeUtils('UTC')

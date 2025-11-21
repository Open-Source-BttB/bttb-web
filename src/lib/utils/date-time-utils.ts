/**
 * Date and time utility functions
 */

/**
 * Formats a date in a specific timezone
 * @param date - The date to format (defaults to current date)
 * @param timeZone - The timezone identifier (e.g., 'America/Chicago', 'America/New_York')
 * @param timeZoneAbbrev - The abbreviation to use for the timezone (e.g., 'CT', 'ET')
 * @returns Formatted date-time string in format: YYYY-MM-DD · HH:mm:ss{TZ}
 */
export function formatDateTimeInTimezone(
  date: Date = new Date(),
  timeZone: string = 'America/Chicago',
  timeZoneAbbrev: string = 'CT'
): string {
  const localTime = new Date(date.toLocaleString('en-US', { timeZone }))

  const year = localTime.getFullYear()
  const month = String(localTime.getMonth() + 1).padStart(2, '0')
  const day = String(localTime.getDate()).padStart(2, '0')
  const hours = String(localTime.getHours()).padStart(2, '0')
  const minutes = String(localTime.getMinutes()).padStart(2, '0')
  const seconds = String(localTime.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} · ${hours}:${minutes}:${seconds}${timeZoneAbbrev}`
}

/**
 * Formats a date in US Central Time (America/Chicago) with 'CT' abbreviation
 * @param date - The date to format (defaults to current date)
 * @returns Formatted date-time string in Central Time
 */
export function formatDateTimeInCentralTime(date: Date = new Date()): string {
  return formatDateTimeInTimezone(date, 'America/Chicago', 'CT')
}

/**
 * Formats a date in US Eastern Time (America/New_York) with 'ET' abbreviation
 * @param date - The date to format (defaults to current date)
 * @returns Formatted date-time string in Eastern Time
 */
export function formatDateTimeInEasternTime(date: Date = new Date()): string {
  return formatDateTimeInTimezone(date, 'America/New_York', 'ET')
}

/**
 * Formats a date in Pacific Time (America/Los_Angeles) with 'PT' abbreviation
 * @param date - The date to format (defaults to current date)
 * @returns Formatted date-time string in Pacific Time
 */
export function formatDateTimeInPacificTime(date: Date = new Date()): string {
  return formatDateTimeInTimezone(date, 'America/Los_Angeles', 'PT')
}

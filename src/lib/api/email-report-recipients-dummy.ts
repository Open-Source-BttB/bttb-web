import type { RecipientFilter, RecipientStat, RecipientsPage, ReportQueryParams } from './email-report-types'

/** TODO: remove — temporary dummy data for recipients pagination UI testing */
export const USE_DUMMY_RECIPIENTS_REPORT = false

const DUMMY_TOTAL = 247
const PAGE_SIZE = 100

const STATUSES: RecipientStat['status'][] = ['sent', 'sent', 'pending', 'sending', 'bounced']

function buildDummyRecipient(index: number): RecipientStat {
  const n = index + 1
  const status = STATUSES[index % STATUSES.length]
  const openCount = index % 4 === 0 ? 0 : (index % 7) + 1
  const clickCount = index % 5 === 0 ? 0 : index % 3
  const sentAt = '2026-05-22T09:37:00.000Z'

  return {
    emailSendId: 10_000 + n,
    toAddress: `recipient.${n}@example.com`,
    status,
    sentAt,
    deliveredAt: status === 'bounced' ? undefined : sentAt,
    firstOpenedAt: openCount > 0 ? '2026-05-22T10:00:00.000Z' : undefined,
    openCount,
    clickCount,
    bouncedAt: status === 'bounced' ? '2026-05-22T09:38:00.000Z' : undefined,
    bounceType: status === 'bounced' ? 'Permanent' : undefined,
    complainedAt: index % 41 === 0 ? '2026-05-22T11:00:00.000Z' : undefined,
  }
}

const ALL_DUMMY: RecipientStat[] = Array.from({ length: DUMMY_TOTAL }, (_, i) => buildDummyRecipient(i))

function matchesFilter(row: RecipientStat, filter: RecipientFilter): boolean {
  switch (filter) {
    case 'opened':
      return row.openCount > 0
    case 'clicked':
      return row.clickCount > 0
    case 'bounced':
      return row.status === 'bounced' || Boolean(row.bouncedAt)
    case 'complained':
      return Boolean(row.complainedAt)
    case 'notopened':
      return row.openCount === 0
    default:
      return true
  }
}

/** Paginated dummy response mirroring GET .../report/recipients */
export function getDummyRecipientsPage(params?: ReportQueryParams): RecipientsPage {
  const page = Math.max(1, params?.page ?? 1)
  const search = params?.search?.trim().toLowerCase() ?? ''

  let rows = ALL_DUMMY
  if (search) {
    rows = rows.filter((r) => r.toAddress.toLowerCase().includes(search))
  }
  if (params?.filter) {
    rows = rows.filter((r) => matchesFilter(r, params.filter!))
  }

  const total = rows.length
  const start = (page - 1) * PAGE_SIZE
  const items = rows.slice(start, start + PAGE_SIZE)

  return {
    items,
    total,
    page,
    pageSize: PAGE_SIZE,
  }
}

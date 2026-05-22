import type { Metadata } from 'next'

export const metadata: Metadata = {
	title: 'Email Reports',
}

/**
 * Route marker for `/admin/reports/emails`.
 *
 * The actual UI shell is rendered in the layout so it persists across
 * navigations.
 */
export default function AdminEmailReportsPageMarker() {
	return <div aria-hidden className="hidden" />
}

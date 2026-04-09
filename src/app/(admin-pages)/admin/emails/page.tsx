import type { Metadata } from 'next'

export const metadata: Metadata = {
	title: 'Emails Management',
}

/**
 * Route marker for `/admin/emails`.
 *
 * The actual UI shell is rendered in `admin/emails/layout.tsx` so it persists
 * across navigations and avoids list reload flicker.
 */
export default function AdminEmailsPage() {
	return <div aria-hidden className="hidden" />
}

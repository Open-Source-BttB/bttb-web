import type { Metadata } from 'next'

export const metadata: Metadata = {
	title: 'Email',
}

/**
 * Route marker for `/admin/emails/[emailId]`.
 *
 * The actual UI shell is rendered in `admin/emails/layout.tsx` so it persists
 * across navigations and avoids list reload flicker.
 */
export default function AdminEmailDetailPage() {
	return <div aria-hidden className="hidden" />
}


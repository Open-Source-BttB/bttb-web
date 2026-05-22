'use client'

import { getEmailLinkBannerMessage } from '@/lib/utils/error-messages'
import { Banner } from '@/ui'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'

function EmailLinkBannerContent() {
	const searchParams = useSearchParams()
	const pathname = usePathname()
	const router = useRouter()
	const message = getEmailLinkBannerMessage(searchParams.get('email_link'))
	const [dismissed, setDismissed] = useState(false)

	if (!message || dismissed) return null

	const handleClose = () => {
		setDismissed(true)
		const params = new URLSearchParams(searchParams.toString())
		params.delete('email_link')
		const query = params.toString()
		router.replace(query ? `${pathname}?${query}` : pathname)
	}

	return (
		<div className="border-b border-gray-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
			<div className="mx-auto max-w-7xl">
				<Banner
					message={message}
					variant="warning"
					onClose={handleClose}
				/>
			</div>
		</div>
	)
}

export function EmailLinkBanner() {
	return (
		<Suspense fallback={null}>
			<EmailLinkBannerContent />
		</Suspense>
	)
}

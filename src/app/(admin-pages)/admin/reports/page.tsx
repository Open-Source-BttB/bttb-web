import { Card } from '@/components/ui'
import { Heading, Text } from '@/ui-kit'
import { ArrowLeftIcon, EnvelopeIcon } from '@heroicons/react/24/outline'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
	title: 'Reports',
}

export default function AdminReportsPage() {
	return (
		<div className="mx-auto max-w-4xl px-4 py-8">
			<div className="mb-8 flex items-center gap-3">
				<Link
					href="/admin"
					className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
					aria-label="Back to admin dashboard"
					title="Back"
				>
					<ArrowLeftIcon className="h-4 w-4" />
				</Link>
				<div>
					<Heading level={1} className="text-2xl font-bold text-slate-900 dark:text-slate-100">
						Reports
					</Heading>
					<Text className="text-sm text-slate-500 dark:text-slate-400">
						View analytics and performance data
					</Text>
				</div>
			</div>

			<div className="grid gap-6 md:grid-cols-2">
				<Link href="/admin/reports/emails" className="block">
					<Card className="cursor-pointer p-6 transition-shadow hover:shadow-lg">
						<div className="flex items-center space-x-4">
							<div className="flex h-12 w-12 items-center justify-center rounded-lg bg-rose-100 dark:bg-rose-900/30">
								<EnvelopeIcon className="h-6 w-6 text-rose-600 dark:text-rose-400" />
							</div>
							<div>
								<Heading level={3} className="font-semibold text-slate-900 dark:text-slate-100">
									Email Reports
								</Heading>
								<Text className="text-sm text-slate-500 dark:text-slate-400">
									Campaign performance, open rates, click tracking
								</Text>
							</div>
						</div>
					</Card>
				</Link>
			</div>
		</div>
	)
}

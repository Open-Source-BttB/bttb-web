'use client'

import { site } from '@/config/sites'
import { SocialIcon } from '@/config/sites/social-icons'

export default function Footer() {
	return (
		<footer className="bg-white dark:bg-gray-900">
			<div className="mx-auto max-w-7xl px-6 pt-16 pb-8 sm:pt-24 lg:px-8 lg:pt-32">
				<div className="mt-8 border-t border-gray-900/10 pt-8 md:flex md:items-center md:justify-between dark:border-white/10">
					<div className="flex gap-x-6 md:order-2">
						{site.footer.social.map((item) => (
							<a
								key={item.name}
								href={item.href}
								target="_blank"
								rel="noopener noreferrer"
								className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
							>
								<span className="sr-only">{item.name}</span>
								<SocialIcon icon={item.icon} />
							</a>
						))}
					</div>
					<p className="mt-8 text-sm/6 text-gray-600 md:order-1 md:mt-0 dark:text-gray-400">
						{site.footer.copyright}
					</p>
				</div>
			</div>
		</footer>
	)
}

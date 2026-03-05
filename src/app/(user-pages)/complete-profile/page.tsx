'use client'

import { UserInfoForm, userInfoFields } from '@/components/survey/survey-component'
import { site } from '@/config/sites'
import { useAuth } from '@/hooks'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const DEFAULT_REDIRECT_AFTER_COMPLETE_PROFILE = '/agents'

export default function CompleteProfilePage() {
	const router = useRouter()
	const { user, setUser } = useAuth()

	useEffect(() => {
		if (!user) {
			router.push('/login')
			return
		}
	}, [user, router])

	if (!user) {
		return null
	}

	const handleComplete = () => {
		const redirectPath =
			site.redirectPathAfterCompleteProfile ?? DEFAULT_REDIRECT_AFTER_COMPLETE_PROFILE
		router.push(redirectPath)
	}

	return (
		<div className="min-h-screen bg-white px-4 py-12 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
			<div className="mx-auto flex max-w-5xl justify-center">
				<UserInfoForm
					userInfoFields={userInfoFields}
					user={user}
					onNext={handleComplete}
					onSuccess={(updatedUser) => setUser(updatedUser)}
				/>
			</div>
		</div>
	)
}

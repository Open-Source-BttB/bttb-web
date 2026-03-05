import { User } from '@/components/auth/types'
import { site } from '@/config/sites'
import { AuthAPI } from '@/lib/api/auth.api'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const DEFAULT_REDIRECT_AFTER_VERIFY = '/agents'

async function getUser(): Promise<User | null> {
	const user = await AuthAPI.getUser()
	return user
}

function getNoNameRedirectPath(user: User): string {
	const config = site.verifyNoNameRedirect
	if (!config) return '/complete-profile'

	if (typeof config === 'string') return config

	const { completeProfilePath, surveyPath, surveyMonkeySource } = config
	const isSurveyMonkey =
		surveyMonkeySource && user.acquisition_source === surveyMonkeySource
	return isSurveyMonkey ? completeProfilePath : surveyPath
}

export default async function VerifyPage() {
	try {
		const user: User | null = await getUser()
		if (user) {
			const hasNoName = !user.first_name && !user.last_name
			if (hasNoName) {
				redirect(getNoNameRedirectPath(user))
			}

			const redirectPath =
				site.redirectPathAfterVerify ?? DEFAULT_REDIRECT_AFTER_VERIFY
			redirect(redirectPath)
		}

		throw new Error('User not found')
	} catch (error) {
		// Error will be caught by error.tsx boundary
		throw error
	}
}

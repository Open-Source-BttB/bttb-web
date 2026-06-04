import { site } from '@/config/sites'

function getStoragePrefix(): string {
	const prefix = site.publicAgent?.trialPreferencesStoragePrefix
	if (prefix) return prefix
	return `${site.siteId}_public_trial_pref_`
}

function storageKey(key: string): string {
	return `${getStoragePrefix()}${key}`
}

/** Guest trial chat hint dismissals (no logged-in user / DB prefs). */
export function getPublicTrialBooleanPreference(
	key: string,
	defaultValue = false,
): boolean {
	if (typeof window === 'undefined') return defaultValue
	try {
		const raw = localStorage.getItem(storageKey(key))
		if (raw === null) return defaultValue
		return raw === 'true'
	} catch {
		return defaultValue
	}
}

export function setPublicTrialBooleanPreference(
	key: string,
	value: boolean,
): void {
	if (typeof window === 'undefined') return
	try {
		localStorage.setItem(storageKey(key), value ? 'true' : 'false')
	} catch {
		// ignore quota / private browsing
	}
}

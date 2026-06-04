import { api } from './api'
import type {
	GuestSessionSettings,
	GuestSessionSettingsPatch,
	GuestSessionSettingsPayload,
} from '@/lib/guest-session/types'

export const GuestSessionAPI = {
	getSettings: async (): Promise<GuestSessionSettings> => {
		try {
			return await api.get<GuestSessionSettings>('/guest-session-settings')
		} catch (error) {
			console.error('Error getting guest session settings:', error)
			throw error
		}
	},

	replaceSettings: async (
		payload: GuestSessionSettingsPayload,
	): Promise<GuestSessionSettings> => {
		try {
			return await api.put<GuestSessionSettings>(
				'/guest-session-settings',
				payload,
			)
		} catch (error) {
			console.error('Error replacing guest session settings:', error)
			throw error
		}
	},

	patchSettings: async (
		payload: GuestSessionSettingsPatch,
	): Promise<GuestSessionSettings> => {
		try {
			return await api.patch<GuestSessionSettings>(
				'/guest-session-settings',
				payload,
			)
		} catch (error) {
			console.error('Error patching guest session settings:', error)
			throw error
		}
	},
}

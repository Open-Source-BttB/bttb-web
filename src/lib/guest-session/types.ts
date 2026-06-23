export interface GuestSessionSettings {
	token_cookie: string
	max_exchanges: number
	max_tokens: number
	max_output_tokens: number
	max_sessions_per_ip: number
	session_ttl_hours: number
	purge_after_hours: number
	created_at: string
	updated_at: string
}

export type GuestSessionSettingsPayload = Omit<
	GuestSessionSettings,
	'created_at' | 'updated_at'
>

export type GuestSessionSettingsPatch = Partial<GuestSessionSettingsPayload>

import { stripYouTubeIdsForSpeech } from '@/lib/utils/youtube-utils'
import { api } from './api'

export interface TextToSpeechParams {
	agent_id: string
	text: string
}

const TTS_WAV_ACCEPT = 'audio/wav'

export async function fetchAgentTtsStreamBlob(
	endpoint: string,
	data: TextToSpeechParams,
): Promise<Blob> {
	const payload = {
		agent_id: data.agent_id,
		text: stripYouTubeIdsForSpeech(data.text),
	}
	const arrayBuffer = await api.post<ArrayBuffer>(endpoint, payload, {
		responseType: 'arraybuffer',
		headers: {
			'Content-Type': 'application/json',
			Accept: TTS_WAV_ACCEPT,
		},
	})
	return new Blob([arrayBuffer], { type: TTS_WAV_ACCEPT })
}

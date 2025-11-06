import type { ChatMessage } from '../components/chat/types'

/**
 * Creates a dummy VoiceSession object for mocking/testing purposes.
 * @returns {VoiceSession} A mock VoiceSession object with sample data.
 */
// export function createDummyVoiceSession():  {
//   return {
//     client_secret: {
//       expires_at: Date.now() + 3600 * 1000,
//       value: 'dummy-client-secret',
//     },
//     expires_at: Date.now() + 3600 * 1000,
//     id: 'dummy-session-id',
//     include: null,
//     input_audio_format: 'wav',
//     input_audio_noise_reduction: null,
//     input_audio_transcription: null,
//     instructions: 'Test instructions for the voice session.',
//     max_response_output_tokens: '256',
//     modalities: ['audio', 'text'],
//     model: 'test-model',
//     object: 'voice-session',
//     output_audio_format: 'mp3',
//     prompt: null,
//     speed: 1,
//     temperature: 0.7,
//     tool_choice: 'default',
//     tools: [],
//     tracing: null,
//     turn_detection: {
//       create_response: true,
//       interrupt_response: false,
//       prefix_padding_ms: 100,
//       silence_duration_ms: 500,
//       threshold: 0.5,
//       type: 'default',
//     },
//     voice: 'en-US-test-voice',
//   }
// }

/**
 * Creates a dummy ChatMessage object for mocking/testing purposes.
 * @param overrides - Optional overrides for the default message properties
 * @returns {ChatMessage} A mock ChatMessage object with sample data.
 */
// export function createDummyChatMessage(overrides: Partial<ChatMessage> = {}): ChatMessage {
//   return {
//     id: `dummy-message-${Date.now()}`,
//     user_id: 'dummy-user-id',
//     conversation_id: 'dummy-conversation-id',
//     role: 'assistant',
//     content: 'This is a dummy chat message for testing purposes.',
//     token_count: 10,
//     created_at: new Date().toISOString(),
//     updated_at: new Date().toISOString(),
//     ...overrides,
//   }
// }

/**
 * Creates dummy ChatMessage array for mocking/testing purposes.
 * @param count - Number of messages to generate (default: 3)
 * @returns {ChatMessage[]} Array of mock ChatMessage objects.
 */
// export function createDummyChatMessages(count: number = 3): ChatMessage[] {
//   const messages: ChatMessage[] = []

//   for (let i = 0; i < count; i++) {
//     messages.push(
//       createDummyChatMessage({
//         id: `dummy-message-${i + 1}`,
//         role: i % 2 === 0 ? 'user' : 'assistant',
//         content: `This is dummy message ${i + 1} for testing purposes.`,
//         created_at: new Date(Date.now() - (count - i) * 60000).toISOString(), // Spread messages over time
//       })
//     )
//   }

//   return messages
// }

/**
 * Creates dummy speech-to-text response for mocking/testing purposes.
 * @param overrides - Optional overrides for the default response
 * @returns {{ text: string; language: string }} Mock speech-to-text response.
 */
export function createDummySpeechToTextResponse(overrides: { text?: string; language?: string } = {}): {
  text: string
  language: string
} {
  return {
    text: 'This is dummy transcribed text from the audio.',
    language: 'en-US',
    ...overrides,
  }
}

/**
 * Creates dummy text-to-speech response for mocking/testing purposes.
 * @param text - The text that was converted to speech
 * @returns {Blob} Mock audio blob response.
 */
export function createDummyTextToSpeechResponse(text: string = 'Hello, this is a test audio.'): Blob {
  // Create a simple WAV file header + some dummy audio data
  const wavHeader = new ArrayBuffer(44)
  const view = new DataView(wavHeader)

  // WAV header
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i))
    }
  }

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + text.length * 2, true) // File size
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true) // Chunk size
  view.setUint16(20, 1, true) // Audio format (PCM)
  view.setUint16(22, 1, true) // Number of channels
  view.setUint32(24, 44100, true) // Sample rate
  view.setUint32(28, 44100 * 2, true) // Byte rate
  view.setUint16(32, 2, true) // Block align
  view.setUint16(34, 16, true) // Bits per sample
  writeString(36, 'data')
  view.setUint32(40, text.length * 2, true) // Data size

  // Create audio data (simple sine wave approximation)
  const audioData = new ArrayBuffer(text.length * 2)
  const audioView = new DataView(audioData)
  for (let i = 0; i < text.length; i++) {
    const sample = Math.sin(i * 0.1) * 1000 // Simple sine wave
    audioView.setInt16(i * 2, sample, true)
  }

  // Combine header and data
  const blob = new Blob([wavHeader, audioData], { type: 'audio/wav' })
  return blob
}

/**
 * Creates a dummy system prompt response for mocking/testing purposes.
 * @param overrides - Optional overrides for the default prompt properties
 * @returns {{ prompt: string; updated_at: string }} Mock system prompt response.
 */
export function createDummySystemPrompt(overrides: { prompt?: string; updated_at?: string } = {}): {
  prompt: string
  updated_at: string
} {
  return {
    prompt:
      'You are a helpful AI assistant that provides accurate and concise information. You should be friendly, professional, and helpful in your responses.',
    updated_at: new Date().toISOString(),
    ...overrides,
  }
}

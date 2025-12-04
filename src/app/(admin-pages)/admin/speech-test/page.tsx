'use client'

import { SpeechToTextTester } from '@/components/admin/speech-to-text-tester'
import { Heading, Text } from '@/components/ui/catalyst'

export default function SpeechTestPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6">
      <div className="space-y-2">
        <Heading level={1} className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Speech-to-Text Test
        </Heading>
        <Text className="text-slate-500 dark:text-slate-400">
          Test the real-time speech-to-text WebSocket service. Record audio and see transcription appear in real-time.
        </Text>
      </div>

      <SpeechToTextTester />
    </div>
  )
}

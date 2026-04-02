'use client'

import SpeechToTextV2, {
	SpeechToTextV2Handle,
} from '@/components/chat/voice/SpeechToTextV2'
import SpokenResponsePlayer, {
	SpokenResponsePlayerHandle,
} from '@/components/chat/voice/SpokenResponsePlayer'
import VoiceSession, {
	VoiceSessionState,
} from '@/components/chat/voice/VoiceSession'
import { STTConnectionStatus } from '@/hooks/use-speech-to-text-ws'
import useConversationStore from '@/stores/useConversationStore'
import {
	ArrowUp,
	ListRestart,
} from 'lucide-react'
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react'
import { BaseModeProps } from '../types'

type SingleModeProps = BaseModeProps & {
	startInConversationMode?: boolean
	startReadToMeEnabled?: boolean
}

interface MicVisualState {
	status: STTConnectionStatus
	disabled: boolean
}

const envConversationDefault =
	typeof process !== 'undefined' &&
	process?.env?.NEXT_PUBLIC_CHAT_CONVERSATION_DEFAULT === 'on'

export default function SingleMode({
	conversationId,
	agentId,
	onSendText,
	appendToUserMessages,
	saveVoiceChatMessage,
	onOpenChangeMode,
	startInConversationMode,
	startReadToMeEnabled,
}: SingleModeProps) {
	const [value, setValue] = useState('')
	const [isComposing, setIsComposing] = useState(false)
	const textareaRef = useRef<HTMLTextAreaElement | null>(null)
	const sttRef = useRef<SpeechToTextV2Handle | null>(null)
	const spokenRef = useRef<SpokenResponsePlayerHandle | null>(null)
	const isManualEditRef = useRef(false)
	const isClearingRef = useRef(false)

	const [conversationActive, setConversationActive] = useState(
		startInConversationMode ?? envConversationDefault ?? false,
	)
	const [readToMeEnabled, setReadToMeEnabled] = useState(
		startReadToMeEnabled ?? false,
	)
	const [micStatus, setMicStatus] = useState<STTConnectionStatus>('idle')
	const [micError, setMicError] = useState<string | null>(null)

	const {
		setSpokenPlayerRef,
		setSpeakBackEnabled,
		composerPrefillText,
		composerPrefillToken,
		clearComposerPrefill,
	} = useConversationStore()

	useEffect(() => {
		setSpokenPlayerRef(
			spokenRef as unknown as React.RefObject<SpokenResponsePlayerHandle>,
		)
		return () => setSpokenPlayerRef(null)
	}, [setSpokenPlayerRef])

	useEffect(() => {
		const shouldSpeakBack = readToMeEnabled && !conversationActive
		setSpeakBackEnabled(shouldSpeakBack)
		if (!shouldSpeakBack) {
			spokenRef.current?.stopSpeaking?.()
		}
	}, [readToMeEnabled, conversationActive, setSpeakBackEnabled])

	useEffect(() => {
		if (!composerPrefillToken || !composerPrefillText) return
		setValue(composerPrefillText)
		sttRef.current?.setTranscript(composerPrefillText)
		clearComposerPrefill()
		requestAnimationFrame(() => {
			textareaRef.current?.focus()
		})
	}, [composerPrefillText, composerPrefillToken, clearComposerPrefill])

	useEffect(() => {
		const el = textareaRef.current
		if (!el) return
		el.style.height = 'auto'
		const viewportMax = Math.max(
			Math.min(window.innerHeight * 0.25, 200),
			80,
		)
		el.style.maxHeight = `${viewportMax}px`
		el.style.height = `${Math.min(el.scrollHeight, viewportMax)}px`
	}, [value])

	const canSend = useMemo(() => {
		return value.trim().length > 0 && !conversationActive
	}, [value, conversationActive])

	const micVisualState: MicVisualState = useMemo(
		() => ({
			status: micStatus,
			disabled: conversationActive,
		}),
		[micStatus, conversationActive],
	)

	const readToMeDisabled = conversationActive

	const handleSubmit = useCallback(
		async (e: React.FormEvent) => {
			e.preventDefault()
			if (conversationActive) return
			const message = value.trim()
			if (!message) return

			if (sttRef.current?.isRecording) {
				sttRef.current.stopRecording()
			}

			isClearingRef.current = true
			setValue('')
			sttRef.current?.clearTranscript()
			requestAnimationFrame(() => {
				isClearingRef.current = false
			})
			await onSendText(message)
		},
		[value, onSendText, conversationActive],
	)

	const onKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
			if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
				e.preventDefault()
				if (canSend) handleSubmit(e as unknown as React.FormEvent)
			}
		},
		[canSend, isComposing, handleSubmit],
	)

	const handleToggleConversation = useCallback(() => {
		setConversationActive((prev) => {
			const next = !prev
			if (next) {
				setReadToMeEnabled(false)
				sttRef.current?.stopRecording()
				sttRef.current?.clearTranscript()
			} else {
				setMicError(null)
			}
			return next
		})
	}, [])

	const handleToggleReadToMe = useCallback(() => {
		if (readToMeDisabled) return
		setReadToMeEnabled((prev) => {
			if (prev) {
				spokenRef.current?.stopSpeaking()
			}
			return !prev
		})
	}, [readToMeDisabled])

	return (
		<form onSubmit={handleSubmit} className="w-full">
			<SpeechToTextV2
				ref={sttRef}
				onTranscriptChange={(text, caretPosition) => {
					if (conversationActive) return
					if (isManualEditRef.current) return
					if (isClearingRef.current) return
					setValue(text)
					if (typeof caretPosition === 'number') {
						requestAnimationFrame(() => {
							const textarea = textareaRef.current
							if (textarea) {
								textarea.selectionStart = caretPosition
								textarea.selectionEnd = caretPosition
							}
						})
					}
				}}
				onError={(msg) => {
					setMicError(msg)
				}}
				onStatusChange={(status) => {
					setMicStatus(status)
					if (status === 'recording') {
						setMicError(null)
					}
				}}
			>
				{({
					status,
					toggleRecording,
					handleTextareaChange,
					handleTextareaSelect,
				}) => (
					<div className="relative w-full overflow-hidden rounded-3xl border border-gray-200 bg-white px-3 pb-16 shadow-sm ring-1 ring-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:ring-slate-700">
						<div className="relative z-10">
							<textarea
								ref={textareaRef}
								dir="auto"
								aria-label="Message input"
								placeholder="Type here and/or talk using the microphone below/right to start communicating…"
								className="mb-3 w-full bg-transparent px-1 pt-4 text-slate-900 focus:outline-none sm:px-2 dark:text-slate-100"
								style={{ resize: 'none' }}
								value={value}
								disabled={conversationActive}
								onChange={(event) => {
									isManualEditRef.current = true
									setValue(event.target.value)
									handleTextareaChange(event)
									sttRef.current?.setTranscript(
										event.target.value,
										event.target.selectionStart ?? undefined,
									)
									requestAnimationFrame(() => {
										isManualEditRef.current = false
									})
								}}
								onKeyDown={onKeyDown}
								rows={1}
								onCompositionStart={() => setIsComposing(true)}
								onCompositionEnd={() => setIsComposing(false)}
								onSelect={(event) => {
									handleTextareaSelect(event)
									const target =
										event.target as HTMLTextAreaElement
									sttRef.current?.setTranscript(
										target.value,
										target.selectionStart ?? undefined,
									)
								}}
							/>
						</div>

						<div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 px-2 pb-3 sm:flex-row sm:items-center sm:justify-between sm:px-3 sm:pb-4">
							<div className="flex items-center gap-2 sm:gap-3">
								<button
									type="button"
									aria-label="Change mode"
									onClick={onOpenChangeMode}
									disabled={!onOpenChangeMode}
									className={`flex h-11 w-11 items-center justify-center rounded-full border text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 ${
										onOpenChangeMode
											? 'border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900'
											: 'cursor-not-allowed border-gray-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-500'
									}`}
								>
									<ListRestart className="h-5 w-5" />
								</button>

								<button
									type="button"
									aria-label="Conversation mode"
									onClick={handleToggleConversation}
									className={`flex min-w-[150px] items-center justify-center rounded-full border px-4 py-2 text-sm font-medium transition-colors sm:min-w-[170px] ${
										conversationActive
											? 'border-slate-800 bg-slate-900 text-slate-100 shadow-sm dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
											: 'border-gray-200 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
									}`}
								>
									{conversationActive
										? 'Conversation Mode ON'
										: 'Conversation Mode'}
								</button>

								<button
									type="button"
									onClick={handleToggleReadToMe}
									disabled={readToMeDisabled}
									className={`flex min-w-[120px] items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
										readToMeDisabled
											? 'cursor-not-allowed border-gray-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-500'
											: readToMeEnabled
												? 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700 dark:border-indigo-500 dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-400'
												: 'border-gray-200 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
									}`}
									aria-label={
										readToMeEnabled
											? 'Audio on'
											: 'Enable audio playback'
									}
								>
									{readToMeEnabled ? 'Audio ON' : 'Read to Me'}
								</button>
							</div>

							<div className="flex items-center justify-between gap-3 sm:justify-end">
								<MicButton
									state={micVisualState}
									onClick={() => {
										if (conversationActive) return
										setMicError(null)
										toggleRecording()
									}}
								/>

								<button
									type="submit"
									aria-label="Send message"
									disabled={!canSend}
									className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
										canSend
											? 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200'
											: 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
									}`}
								>
									<ArrowUp className="h-5 w-5" />
								</button>
							</div>
						</div>

						{readToMeEnabled && (
							<SpokenResponsePlayer
								agentId={agentId}
								ref={spokenRef}
								onPlayingChange={() => {}}
							/>
						)}

						{conversationActive && (
							<div className="sr-only">
								<VoiceSession
									key={`conversation-${conversationId}`}
									verbose={false}
									autoStartSession
									conversationId={conversationId}
									agentId={agentId}
									appendToUserMessages={
										appendToUserMessages
									}
									saveVoiceChatMessage={saveVoiceChatMessage}
									onSessionState={(state) => {
										if (
											state ===
											VoiceSessionState.Ended
										) {
											setConversationActive(false)
										}
									}}
								/>
							</div>
						)}

						{micError && (
							<p className="px-2 pb-4 text-xs text-amber-600 dark:text-amber-400">
								{micError}
							</p>
						)}
					</div>
				)}
			</SpeechToTextV2>
		</form>
	)
}

function MicButton({
	state,
	onClick,
}: {
	state: MicVisualState
	onClick: () => void
}) {
	const isActive =
		state.status === 'recording' ||
		state.status === 'reconnecting' ||
		state.status === 'restarting' ||
		state.status === 'connected' ||
		state.status === 'connecting'
	const isRecording =
		state.status === 'recording'
	const isReconnecting =
		state.status === 'reconnecting' ||
		state.status === 'restarting'
	const disabled =
		state.disabled ||
		state.status === 'connecting' ||
		state.status === 'connected'

	return (
		<button
			type="button"
			onClick={onClick}
			disabled={disabled}
			className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-all duration-200 ${
				disabled
					? 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
					: isActive
						? 'bg-indigo-500 text-white hover:bg-indigo-600 dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-400'
						: 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200'
			}`}
			aria-label={
				disabled
					? 'Microphone disabled'
					: isReconnecting
						? 'Microphone reconnecting'
						: isRecording
							? 'Recording - click to stop'
							: 'Click to start recording'
			}
		>
			{isRecording && (
				<span className="absolute inset-0 rounded-full bg-indigo-400/30 animate-ping" />
			)}
			{isRecording && (
				<span className="absolute inset-[-4px] rounded-full bg-indigo-500/40" />
			)}
			{isReconnecting && (
				<span className="absolute inset-[-2px] animate-spin rounded-full border-2 border-amber-400 border-t-transparent dark:border-amber-300" />
			)}
			<span className="relative z-10">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="currentColor"
					className="h-6 w-6"
				>
					<path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Zm5-3a1 1 0 1 1 2 0 7 7 0 0 1-6 6.93V21a1 1 0 1 1-2 0v-3.07A7 7 0 0 1 5 11a1 1 0 1 1 2 0 5 5 0 1 0 10 0Z" />
				</svg>
			</span>
		</button>
	)
}


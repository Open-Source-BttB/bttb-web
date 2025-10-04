'use client'

import { ChatAPI } from '@/api/chat.api'
import { Check, Loader2, Mic, MicOff, Radio, Volume2, VolumeX, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

interface SpeechToTextProps {
  conversationId: string
  agentId: string
  toggleRecording: (isRecording: boolean) => void
  onTranscriptionComplete?: (transcription: string) => void
  aiResponse?: string
  onAiResponseProcessed?: () => void
  isSoundEnabled?: boolean
  // Render-prop children to customize UI; keeps logic here and exposes handlers/state
  children?: (args: {
    isRecording: boolean
    isHoldMode: boolean
    isProcessing: boolean
    isPlayingResponse: boolean
    audioLevel: number
    onMouseDown: (e: React.MouseEvent) => void
    onMouseUp: (e: React.MouseEvent) => void
    onClick: () => void
    onTouchStart: (e: React.TouchEvent) => void
    onTouchEnd: (e: React.TouchEvent) => void
    cancelRecording: () => void
    toggleSound?: () => void
    isSoundEnabled?: boolean
  }) => React.ReactNode
}

interface SpeechToTextState {
  isRecording: boolean
  isHoldMode: boolean
  isProcessing: boolean
  isCancelled: boolean
  isPlayingResponse: boolean
}

export default function SpeechToText({
  conversationId,
  agentId,
  toggleRecording,
  onTranscriptionComplete,
  aiResponse,
  onAiResponseProcessed,
  isSoundEnabled: isSoundEnabledProps,
  children,
}: SpeechToTextProps) {
  // Recording states
  const [state, setState] = useState<SpeechToTextState>({
    isRecording: false,
    isHoldMode: false,
    isProcessing: false,
    isCancelled: false,
    isPlayingResponse: false,
  })

  const [isSoundEnabled, setIsSoundEnabled] = useState(!!isSoundEnabledProps)
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioChunks, setAudioChunks] = useState<Blob[]>([])
  const [aiAudioStream, setAiAudioStream] = useState<MediaStream | null>(null)
  const suppressNextAudioErrorRef = useRef<boolean>(false)

  // Refs
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const mouseDownTimer = useRef<NodeJS.Timeout | null>(null)
  const audioLevelInterval = useRef<NodeJS.Timeout | null>(null)
  const [audioLevel, setAudioLevel] = useState(0)
  const [averageAudioLevel, setAverageAudioLevel] = useState(0)
  const audioLevelSamples = useRef<number[]>([])
  const ignoreNextClickRef = useRef<boolean>(false)

  // Audio context and nodes refs
  const detectAudioLevelRef = useRef<{ stop: () => void } | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null)

  // Function to clean up audio context and nodes
  const cleanupAudioContext = useCallback(() => {
    try {
      // Disconnect and clean up nodes
      if (sourceNodeRef.current) {
        sourceNodeRef.current.disconnect()
        sourceNodeRef.current = null
      }

      // Close audio context
      if (audioContextRef.current) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }

      // Reset audio element
      if (audioRef.current) {
        const audio = audioRef.current
        audio.pause()

        // Clear event handlers
        audio.onloadeddata = null
        audio.oncanplay = null
        audio.onerror = null
        audio.onended = null

        // Clear source
        if (audio.src) {
          try {
            const url = new URL(audio.src)
            if (url.protocol === 'blob:') {
              URL.revokeObjectURL(audio.src)
            }
          } catch (e) {
            console.warn('Error revoking object URL:', e)
          }
          // audio.src = '';
          // audio.load();
        }
      }

      // Reset current URL ref
      if (currentAudioUrlRef.current) {
        currentAudioUrlRef.current = null
      }
    } catch (e) {
      console.warn('Error during cleanup:', e)
    }
  }, [])

  const createMediaStreamFromAudio = useCallback(
    (audioElement: HTMLAudioElement): MediaStream => {
      // Clean up previous context and nodes
      cleanupAudioContext()

      // Create new context and nodes
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      audioContextRef.current = ctx

      const source = ctx.createMediaElementSource(audioElement)
      sourceNodeRef.current = source

      const destination = ctx.createMediaStreamDestination()
      source.connect(destination)
      source.connect(ctx.destination) // This allows us to still hear the audio

      return destination.stream
    },
    [cleanupAudioContext]
  )

  // Ref to track current audio URL
  const currentAudioUrlRef = useRef<string | null>(null)

  // Debug function to log current state
  const debugState = useCallback(() => {
    console.log('Current state:', {
      isRecording: state.isRecording,
      isHoldMode: state.isHoldMode,
      isProcessing: state.isProcessing,
      isCancelled: state.isCancelled,
      hasTimer: !!mouseDownTimer.current,
      hasStream: !!audioStream,
      hasRecorder: !!mediaRecorder,
    })
  }, [state, audioStream, mediaRecorder])

  // Function to set up audio playback
  const setupAudioPlayback = useCallback(
    async (url: string) => {
      if (!audioRef.current) return

      const audio = audioRef.current

      // If we're already playing this URL, don't set up again
      if (currentAudioUrlRef.current === url) {
        return
      }

      // Clean up previous audio context and URL
      cleanupAudioContext()

      // Update current URL ref
      currentAudioUrlRef.current = url

      return new Promise<void>((resolve, reject) => {
        audio.src = url
        audio.play()
        setState((prev) => ({ ...prev, isPlayingResponse: true }))
        resolve()
        // const onCanPlayThrough = async () => {
        //   try {
        //     // Create new audio context and stream
        //     const stream = createMediaStreamFromAudio(audio);
        //     setAiAudioStream(stream);

        //     // Try to play
        //     await audio.play();
        //     console.log('Audio playing successfully');
        //     setState((prev) => ({ ...prev, isPlayingResponse: true }));
        //     resolve();
        //   } catch (error) {
        //     console.error('Error playing audio:', error);
        //     cleanupAudioContext();
        //     setState((prev) => ({ ...prev, isPlayingResponse: false }));
        //     reject(error);
        //   } finally {
        //     audio.removeEventListener('canplaythrough', onCanPlayThrough);
        //   }
        // };

        // audio.addEventListener('canplaythrough', onCanPlayThrough);

        // // Set new source and load
        // audio.src = url;
        // audio.load();
      })
    },
    [cleanupAudioContext, createMediaStreamFromAudio]
  )

  // Stop AI playback immediately and clean up
  const stopAiPlayback = useCallback(() => {
    try {
      if (audioRef.current) {
        const audio = audioRef.current
        audio.pause()
        try {
          if (audio.src) {
            const url = new URL(audio.src)
            if (url.protocol === 'blob:') {
              URL.revokeObjectURL(audio.src)
            }
          }
        } catch {}
        try {
          // Suppress the next error that can fire when clearing src
          suppressNextAudioErrorRef.current = true
          // Clear any media stream and remove the src attribute entirely
          ;(audio as any).srcObject = null
          if (audio.hasAttribute('src')) {
            audio.removeAttribute('src')
          }
          // Force the element to reset without an empty src
          audio.load?.()
        } catch {}
      }
    } catch (e) {
      console.warn('Error stopping AI playback:', e)
    }
    cleanupAudioContext()
    setState((prev) => ({ ...prev, isPlayingResponse: false }))
  }, [cleanupAudioContext])

  // Function to process AI response to speech
  const processAiResponse = useCallback(
    async (text: string) => {
      console.log('processAiResponse', text, '-- state.isSoundEnabled: ', isSoundEnabled)
      // Skip audio processing if sound is disabled
      if (!isSoundEnabled) {
        // if (onAiResponseProcessed) {
        //   onAiResponseProcessed();
        // }
        return
      }

      setState((prev) => ({ ...prev, isGeneratingAudio: true }))
      try {
        const audioBlob = await ChatAPI.textToSpeech({
          text,
          conversation_id: conversationId,
          agent_id: agentId,
        })

        console.log('Response from TTS:', audioBlob)

        // Handle both Blob and ArrayBuffer responses
        let finalBlob: Blob
        if (audioBlob instanceof Blob) {
          finalBlob = audioBlob
        } else if (audioBlob instanceof ArrayBuffer) {
          finalBlob = new Blob([audioBlob], { type: 'audio/mpeg' })
        } else {
          console.error('Unexpected response type:', typeof audioBlob)
          throw new Error('Invalid response format')
        }

        console.log('Audio blob:', {
          size: finalBlob.size,
          type: finalBlob.type,
        })

        const url = URL.createObjectURL(finalBlob)
        console.log('Created URL:', url)
        // const audioBlob = await speechResponse.blob();
        // const url = URL.createObjectURL(speechResponse);

        // console.log('Creating audio from blob:', {
        //   blobSize: audioBlob.size,
        //   blobType: audioBlob.type,
        //   url,
        // });

        // if (audioRef.current) {
        //   audioRef.current.src = url;
        //   audioRef.current.play();
        //   setState((prev) => ({ ...prev, isPlayingResponse: true }));
        // }

        await setupAudioPlayback(url)

        // // Set up audio playback
        // if (audioRef.current) {
        //   const audio = audioRef.current;

        //   // Remove old event listeners
        //   audio.onloadeddata = null;
        //   audio.oncanplay = null;
        //   audio.onerror = null;

        //   // Reset state
        //   audio.pause();
        //   audio.currentTime = 0;

        //   // Set new source and load
        //   audio.src = url;
        //   audio.load();

        //   // Set up audio playback
        //   console.log('Setting up audio playback');
        //   await setupAudioPlayback(url);
        // }

        // if (audioRef.current) {
        //   audioRef.current.src = url;
        //   audioRef.current.play();
        //   setState((prev) => ({ ...prev, isPlayingResponse: true }));
        // }

        // Notify parent that we've processed the response
        if (onAiResponseProcessed) {
          onAiResponseProcessed()
        }
      } catch (error) {
        console.error('Error generating speech:', error)
      } finally {
        setState((prev) => ({
          ...prev,
          isGeneratingAudio: false,
        }))
      }
    },
    [setupAudioPlayback, isSoundEnabled]
  )

  // Watch for AI response changes
  useEffect(() => {
    if (aiResponse) {
      processAiResponse(aiResponse)
    }
  }, [aiResponse])

  // If sound is toggled off while AI is speaking, stop immediately
  useEffect(() => {
    if (!isSoundEnabled && state.isPlayingResponse) {
      stopAiPlayback()
    }
  }, [isSoundEnabled, state.isPlayingResponse, stopAiPlayback])

  useEffect(() => {
    setIsSoundEnabled(!!isSoundEnabledProps)
  }, [isSoundEnabledProps])

  const detectAudioLevel = useCallback((stream: MediaStream) => {
    const audioContext = new AudioContext()
    const analyser = audioContext.createAnalyser()
    const microphone = audioContext.createMediaStreamSource(stream)
    microphone.connect(analyser)
    analyser.fftSize = 256
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    if (audioLevelInterval.current) {
      clearInterval(audioLevelInterval.current)
    }

    audioLevelInterval.current = setInterval(() => {
      console.log('audioLevelInterval')
      analyser.getByteFrequencyData(dataArray)
      const average = dataArray.reduce((acc, val) => acc + val, 0) / bufferLength
      setAudioLevel(average)

      // Track samples for average calculation
      audioLevelSamples.current.push(average)
      // Keep only last 50 samples (5 seconds at 100ms intervals)
      if (audioLevelSamples.current.length > 50) {
        audioLevelSamples.current.shift()
      }

      // Calculate running average
      const runningAverage =
        audioLevelSamples.current.reduce((acc, val) => acc + val, 0) / audioLevelSamples.current.length
      setAverageAudioLevel(runningAverage)
    }, 100)

    detectAudioLevelRef.current = {
      stop: () => {
        if (audioLevelInterval.current) {
          clearInterval(audioLevelInterval.current)
        }
        audioContext.close()
      },
    }
  }, [])

  const processInputAudio = useCallback(
    async (audioBlob: Blob) => {
      // Check if the audio level was too low (silence detection)
      const silenceThreshold = 10 // Adjust this threshold as needed

      console.log('Processing audio with average level:', averageAudioLevel, 'threshold:', silenceThreshold)
      if (averageAudioLevel < silenceThreshold) {
        console.log('Audio level too low, skipping transcription:', averageAudioLevel)
        setState((prev) => ({ ...prev, isProcessing: false, isPlayingResponse: false }))
        return
      }

      setState((prev) => ({ ...prev, isProcessing: true, isPlayingResponse: false }))
      try {
        // Step 1: Transcribe audio
        const transcribedData = await ChatAPI.speechToText({
          audio: audioBlob,
          conversation_id: conversationId,
          agent_id: agentId,
        })

        // Additional check: if the transcribed text seems like a false positive
        const suspiciousPhrases = [
          'share this video',
          'subscribe',
          'like and subscribe',
          'follow us',
          'social media',
          '📢',
          '🎥',
          '👍',
          '🔔',
        ]

        const lowerText = transcribedData?.text.toLowerCase()
        const isSuspicious = suspiciousPhrases.some((phrase) => lowerText.includes(phrase.toLowerCase()))

        if (isSuspicious && averageAudioLevel < 20) {
          console.log('Detected suspicious transcription with low audio level, skipping:', transcribedData.text)
          setState((prev) => ({ ...prev, isProcessing: false }))
          return
        }

        // Send transcription to parent component
        if (onTranscriptionComplete) {
          onTranscriptionComplete(transcribedData?.text || '')
        }
      } catch (error) {
        console.error('Error in transcription:', error)
      } finally {
        setState((prev) => ({
          ...prev,
          isProcessing: false,
        }))
      }
    },
    [onTranscriptionComplete, averageAudioLevel]
  )

  const startRecording = useCallback(
    async (holdMode: boolean = false) => {
      try {
        console.log('startRecording', holdMode)

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        setAudioStream(stream)

        const recorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus',
        })
        const chunks: Blob[] = []

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunks.push(event.data)
          }
        }

        setMediaRecorder(recorder)
        setAudioChunks(chunks)
        recorder.start()
        setState((prev) => ({
          ...prev,
          isRecording: true,
          isHoldMode: holdMode,
          isCancelled: false,
          isPlayingResponse: false,
        }))

        // Reset audio level tracking for new recording
        audioLevelSamples.current = []
        setAverageAudioLevel(0)

        if (toggleRecording) toggleRecording(true)

        // Start audio level detection
        return detectAudioLevel(stream)
      } catch (error) {
        console.error('Error starting recording:', error)
        // Reset state on error
        setState((prev) => ({
          ...prev,
          isRecording: false,
          isHoldMode: false,
          isPlayingResponse: false,
        }))
      }
    },
    [detectAudioLevel, toggleRecording]
  )

  const stopRecording = useCallback(
    async (shouldProcess: boolean = true) => {
      if (!mediaRecorder || !state.isRecording) return

      console.log('stopRecording called, shouldProcess:', shouldProcess)

      return new Promise<void>((resolve) => {
        mediaRecorder.onstop = async () => {
          console.log('MediaRecorder stopped')

          if (audioStream) {
            audioStream.getTracks().forEach((track) => track.stop())
            setAudioStream(null)
          }

          if (shouldProcess) {
            // Process the recorded audio
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' })
            await processInputAudio(audioBlob)
          }

          resolve()
        }

        mediaRecorder.stop()
        setState((prev) => ({
          ...prev,
          isRecording: false,
          isHoldMode: false,
          isCancelled: false,
          isPlayingResponse: false,
        }))

        if (detectAudioLevelRef.current) {
          detectAudioLevelRef.current.stop()
        }
        if (toggleRecording) toggleRecording(false)
      })
    },
    [mediaRecorder, state.isRecording, audioStream, audioChunks, processInputAudio, toggleRecording]
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()

      // Only handle mouse events on non-touch devices
      if ('ontouchstart' in window) {
        return
      }

      mouseDownTimer.current = setTimeout(() => {
        // We entered hold-to-talk; ignore the subsequent click event
        ignoreNextClickRef.current = true
        startRecording(true)
      }, 300) // Hold for 300ms to activate hold mode
    },
    [startRecording]
  )

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      e.stopPropagation()

      console.log('Touch start detected')
      debugState()

      // Clear any existing timer
      if (mouseDownTimer.current) {
        clearTimeout(mouseDownTimer.current)
        mouseDownTimer.current = null
      }

      mouseDownTimer.current = setTimeout(() => {
        console.log('Starting hold mode recording')
        startRecording(true)
      }, 300) // Hold for 300ms to activate hold mode
    },
    [startRecording]
  )

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()

      // Only handle mouse events on non-touch devices
      if ('ontouchstart' in window) {
        return
      }

      if (mouseDownTimer.current) {
        clearTimeout(mouseDownTimer.current)
        mouseDownTimer.current = null
      }

      if (state.isHoldMode && state.isRecording) {
        // We are releasing after hold-to-talk; prevent the click handler from toggling recording
        ignoreNextClickRef.current = true
        stopRecording(true)
      }
    },
    [state.isHoldMode, state.isRecording, stopRecording]
  )

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      e.stopPropagation()

      console.log('Touch end detected, isHoldMode:', state.isHoldMode, 'isRecording:', state.isRecording)
      debugState()

      // Clear the hold timer
      if (mouseDownTimer.current) {
        clearTimeout(mouseDownTimer.current)
        mouseDownTimer.current = null
      }

      // If we were in hold mode and recording, stop recording
      if (state.isHoldMode && state.isRecording) {
        console.log('Stopping hold mode recording')
        stopRecording(true)
        return
      }

      // If we were recording but not in hold mode, stop recording
      if (state.isRecording && !state.isHoldMode) {
        console.log('Stopping normal recording')
        stopRecording(true)
        return
      }

      // If we weren't recording, start normal recording
      if (!state.isRecording) {
        console.log('Starting normal recording')
        startRecording(false)
      }
    },
    [state.isHoldMode, state.isRecording, startRecording, stopRecording]
  )

  const handleClick = useCallback(() => {
    // Only handle click for desktop/mouse interactions
    if ('ontouchstart' in window) {
      return // Skip on touch devices
    }

    // If we just completed a hold-to-talk interaction, ignore this synthetic click
    if (ignoreNextClickRef.current) {
      ignoreNextClickRef.current = false
      return
    }

    if (mouseDownTimer.current) {
      clearTimeout(mouseDownTimer.current)
      mouseDownTimer.current = null
    }

    if (state.isRecording && !state.isHoldMode) {
      stopRecording(true)
    } else if (!state.isRecording && !state.isHoldMode) {
      startRecording(false)
    }
  }, [state.isRecording, state.isHoldMode, startRecording, stopRecording])

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragStart = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    console.log('cleanupAudioContext')

    return () => {
      // Clear timers
      if (mouseDownTimer.current) {
        clearTimeout(mouseDownTimer.current)
        mouseDownTimer.current = null
      }
      if (audioStream) {
        audioStream.getTracks().forEach((track) => track.stop())
      }
      if (audioRef.current?.src) {
        URL.revokeObjectURL(audioRef.current.src)
      }
      cleanupAudioContext()
    }
  }, [audioStream, cleanupAudioContext])

  // Reset state when component unmounts or when recording stops unexpectedly
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && state.isRecording) {
        console.log('Page hidden, stopping recording')
        stopRecording(false)
      }
    }

    const handleBeforeUnload = () => {
      if (state.isRecording) {
        console.log('Page unloading, stopping recording')
        stopRecording(false)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [state.isRecording, stopRecording])

  return (
    <div className="relative">
      {children ? (
        children({
          isRecording: state.isRecording,
          isHoldMode: state.isHoldMode,
          isProcessing: state.isProcessing,
          isPlayingResponse: state.isPlayingResponse,
          audioLevel,
          isSoundEnabled,
          onMouseDown: handleMouseDown,
          onMouseUp: handleMouseUp,
          onClick: handleClick,
          onTouchStart: handleTouchStart,
          onTouchEnd: handleTouchEnd,
          cancelRecording: () => {
            setState((prev) => ({ ...prev, isCancelled: true }))
            stopRecording(false)
          },
          toggleSound: () =>
            setIsSoundEnabled((prev) => {
              const nextEnabled = !prev
              if (!nextEnabled) {
                // Turning sound off: stop any current playback immediately
                stopAiPlayback()
              }
              return nextEnabled
            }),
        })
      ) : (
        <button
          type="button"
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onClick={handleClick}
          onContextMenu={handleContextMenu}
          onDragStart={handleDragStart}
          draggable={false}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          disabled={state.isProcessing}
          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center ${
            state.isProcessing
              ? 'bg-blue-500 hover:bg-blue-600'
              : state.isRecording
                ? state.isHoldMode
                  ? 'animate-pulse bg-blue-500 hover:bg-blue-600'
                  : 'bg-red-500 hover:bg-red-600'
                : 'bg-blue-500 hover:bg-blue-600'
          } relative touch-manipulation rounded-full text-white transition-all duration-200 select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50`}
          style={{ touchAction: 'manipulation' }}
        >
          {state.isProcessing ? (
            <Loader2 className="pointer-events-none h-5 w-5 animate-spin" />
          ) : state.isRecording ? (
            state.isHoldMode ? (
              <Radio className="pointer-events-none h-5 w-5 animate-pulse" />
            ) : (
              <MicOff className="pointer-events-none h-5 w-5" />
            )
          ) : (
            <Mic className="pointer-events-none h-5 w-5" />
          )}

          {state.isRecording && !state.isCancelled && (
            <div className="pointer-events-none absolute inset-0 rounded-full">
              <div
                className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-blue-400"
                style={{
                  opacity: audioLevel / 255,
                  animationDuration: '1s',
                  animationIterationCount: 'infinite',
                }}
              />
            </div>
          )}
        </button>
      )}

      {/* Default cancel and sound toggle are only shown when no custom children are provided */}
      {!children && state.isRecording && !state.isHoldMode && (
        <button
          type="button"
          onClick={() => {
            setState((prev) => ({ ...prev, isCancelled: true }))
            stopRecording(false)
          }}
          className="absolute -top-3 -right-3 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow-sm transition-all duration-200 hover:bg-red-600"
        >
          <X className="h-3 w-3" />
        </button>
      )}

      {!children && (
        <button
          type="button"
          onClick={() =>
            setIsSoundEnabled((prev) => {
              const nextEnabled = !prev
              if (!nextEnabled) {
                stopAiPlayback()
              }
              return nextEnabled
            })
          }
          className={`absolute -top-4 -left-7 flex h-6 w-6 items-center justify-center ${isSoundEnabled ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-500 hover:bg-gray-600'} rounded-full text-white shadow-sm transition-all duration-200`}
        >
          {isSoundEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
        </button>
      )}

      {/* Hidden audio element for response playback */}
      <audio
        ref={audioRef}
        onEnded={() => {
          setState((prev) => ({ ...prev, isPlayingResponse: false }))
          // cleanupAudioContext();
        }}
        onError={(e) => {
          // Ignore the next error once after an intentional stop/reset
          if (suppressNextAudioErrorRef.current) {
            suppressNextAudioErrorRef.current = false
            return
          }
          // Ignore benign errors when src is cleared intentionally
          if (!e.currentTarget.getAttribute('src')) {
            return
          }
          console.error('Audio error:', {
            error: e.currentTarget.error,
            src: e.currentTarget.src,
            readyState: e.currentTarget.readyState,
            networkState: e.currentTarget.networkState,
          })
          cleanupAudioContext()
          setState((prev) => ({ ...prev, isPlayingResponse: false }))
        }}
        preload="auto"
        className="hidden"
      />
    </div>
  )
}

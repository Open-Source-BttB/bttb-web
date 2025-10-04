import { useEffect, useRef, useState } from 'react'

interface TimelineVisualizerProps {
  audioStream: MediaStream | null
  isListening: boolean
  className?: string
}

const TimelineVisualizer: React.FC<TimelineVisualizerProps> = ({ audioStream, isListening, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const dataArrayRef = useRef<Uint8Array | null>(null)
  const animationFrameId = useRef<number | null>(null)
  const audioHistoryRef = useRef<number[]>([])
  const maxHistoryLength = 100 // Number of data points to keep in history
  const frameCounterRef = useRef<number>(0)

  useEffect(() => {
    console.log('TimelineVisualizer: isListening=', isListening, 'audioStream=', !!audioStream)

    if (isListening && audioStream) {
      startVisualizer()
      // Add some test data immediately to see bars
      audioHistoryRef.current = [0.5, 0.3, 0.7, 0.2, 0.6, 0.4, 0.8, 0.1, 0.9, 0.3]
    } else {
      stopVisualizer()
      // Reset when not listening
      audioHistoryRef.current = []
    }

    return () => {
      stopVisualizer()
    }
  }, [audioStream, isListening])

  const startVisualizer = async () => {
    try {
      if (!audioStream) {
        console.log('No audio stream available')
        return
      }

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      audioContextRef.current = audioCtx

      const source = audioCtx.createMediaStreamSource(audioStream)
      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = 256 // Smaller for better performance
      analyser.smoothingTimeConstant = 0.3 // Smoothing for better visualization

      const bufferLength = analyser.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)

      source.connect(analyser)

      analyserRef.current = analyser
      dataArrayRef.current = dataArray

      console.log('Audio visualizer started successfully')
      draw()
    } catch (error) {
      console.error('Error starting audio visualizer:', error)
    }
  }

  const stopVisualizer = () => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current)
      animationFrameId.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
  }

  const draw = () => {
    if (!canvasRef.current) {
      return
    }

    const canvas = canvasRef.current

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      console.log('No 2D context')
      return
    }

    const WIDTH = canvas.width
    const HEIGHT = canvas.height

    const render = () => {
      ctx.clearRect(0, 0, WIDTH, HEIGHT)

      if (isListening && analyserRef.current && dataArrayRef.current) {
        // Get audio data using byteTimeDomainData for better waveform
        const analyser = analyserRef.current
        const dataArray = dataArrayRef.current
        // @ts-ignore
        analyser.getByteTimeDomainData(dataArray)

        // Calculate waveform value (inspired by sound-visualizer)
        const waveform = calculateWaveform(dataArray)
        const normalizedVolume = Math.min(waveform / 128, 1)

        // Add new audio data to history (slower movement)
        frameCounterRef.current += 1

        // Only add new data every 3 frames to slow down movement
        if (frameCounterRef.current % 20 === 0) {
          const volumeToAdd = Math.max(normalizedVolume, 0.1) // Minimum 0.1 to ensure visibility
          audioHistoryRef.current = [...audioHistoryRef.current, volumeToAdd]
          if (audioHistoryRef.current.length > maxHistoryLength) {
            audioHistoryRef.current = audioHistoryRef.current.slice(-maxHistoryLength)
          }
        }

        // Draw timeline
        drawTimeline(ctx, WIDTH, HEIGHT)
      } else {
        // Draw static timeline when not listening
        drawTimeline(ctx, WIDTH, HEIGHT)
      }

      if (isListening) {
        animationFrameId.current = requestAnimationFrame(render)
      }
    }

    render()
  }

  // Calculate waveform value (inspired by sound-visualizer library)
  const calculateWaveform = (dataArray: Uint8Array): number => {
    let max = 0
    let min = 255

    for (let i = 0; i < dataArray.length; i++) {
      const value = dataArray[i]
      if (value > max) max = value
      if (value < min) min = value
    }

    return max - min
  }

  const drawTimeline = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const centerY = height / 2
    const timelineY = centerY

    // Draw dotted base line
    ctx.strokeStyle = '#9CA3AF' // Light gray
    ctx.lineWidth = 1
    ctx.setLineDash([1, 2]) // Dotted line pattern
    ctx.beginPath()
    ctx.moveTo(0, timelineY)
    ctx.lineTo(width, timelineY)
    ctx.stroke()
    ctx.setLineDash([]) // Reset line dash

    // Draw audio history
    if (audioHistoryRef.current.length > 0) {
      const maxBarHeight = height / 2 - 6 // Max bar height

      audioHistoryRef.current.forEach((volume: number, index: number) => {
        // Calculate position (moving from right to left)
        // To space bars by 2px and have the most recent bar reach the far right edge,
        // we need to offset the calculation so the last (most recent) bar is at (width - barWidth).
        // This ensures the timeline fills the canvas width as expected.
        const barSpacing = 2
        // Calculate so the most recent bar is at the far right, and the oldest at the far left (x=0)
        const totalBars = audioHistoryRef.current.length
        const x = width - (totalBars - index) * barSpacing
        const barHeight = Math.max(volume * maxBarHeight, 1) // Minimum height of 1px

        // Only draw if the bar is within the visible area
        if (x >= 0 && x < width) {
          if (volume > 0.05) {
            ctx.fillStyle = '#000000' // Black bars
            ctx.fillRect(x, timelineY - barHeight, 1, barHeight)
            ctx.fillRect(x, timelineY, 1, barHeight)
          } else {
            ctx.fillStyle = '#9CA3AF' // Light gray dots
            ctx.beginPath()
            ctx.arc(x, timelineY, 1, 0, 2 * Math.PI)
            ctx.fill()
          }
        }

        // Test: Always draw a red bar at position 50 to verify drawing works
        if (index === 0) {
          ctx.fillStyle = '#FF0000' // Red test bar
          ctx.fillRect(50, timelineY - 10, 3, 20)
          console.log('Drew test red bar at x=50')
        }
      })
    }
  }

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={40}
      className={`h-10 w-full rounded-lg border border-gray-200 bg-white ${className}`}
    />
  )
}

export default TimelineVisualizer

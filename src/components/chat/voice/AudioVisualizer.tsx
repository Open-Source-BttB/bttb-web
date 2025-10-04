import { useEffect, useRef } from 'react'

const AudioVisualizer: React.FC<{ audioStream: MediaStream | null; isListening: boolean }> = ({
  audioStream,
  isListening,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const dataArrayRef = useRef<Uint8Array | null>(null)
  const animationFrameId = useRef<number | null>(null)

  useEffect(() => {
    if (isListening && audioStream) {
      startVisualizer()
    } else {
      stopVisualizer()
      // Render gray lines immediately when not listening
      if (canvasRef.current) {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        if (ctx) {
          const WIDTH = canvas.width
          const HEIGHT = canvas.height
          const CENTER_Y = HEIGHT / 2

          ctx.clearRect(0, 0, WIDTH, HEIGHT)
          ctx.fillStyle = `rgb(156, 163, 175)` // Gray color

          const numLines = 11
          const lineSpacing = WIDTH / (numLines + 1)
          let x = lineSpacing

          for (let i = 0; i < numLines; i++) {
            const baseHeight = 1
            ctx.fillRect(x - 0.5, CENTER_Y - baseHeight / 2, 1, baseHeight)
            x += lineSpacing
          }
        }
      }
    }

    return () => {
      stopVisualizer()
    }
  }, [audioStream, isListening])

  const startVisualizer = async () => {
    try {
      if (!audioStream) return

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      audioContextRef.current = audioCtx

      const source = audioCtx.createMediaStreamSource(audioStream)
      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = 64 // Smaller for more bars
      analyser.smoothingTimeConstant = 0.8

      const bufferLength = analyser.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)

      source.connect(analyser)

      analyserRef.current = analyser
      dataArrayRef.current = dataArray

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
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const WIDTH = canvas.width
    const HEIGHT = canvas.height
    const CENTER_Y = HEIGHT / 2 // Center point

    const render = () => {
      ctx.clearRect(0, 0, WIDTH, HEIGHT)

      const numLines = 11
      const lineSpacing = WIDTH / (numLines + 1)
      let x = lineSpacing

      if (isListening && analyserRef.current && dataArrayRef.current) {
        // Real-time audio visualization
        const analyser = analyserRef.current
        const dataArray = dataArrayRef.current
        // @ts-ignore
        analyser.getByteFrequencyData(dataArray)

        // Calculate average volume to determine if there's noise
        const averageVolume = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length
        const hasNoise = averageVolume > 10 // Threshold for noise detection

        for (let i = 0; i < numLines; i++) {
          // Sample from different parts of the frequency data
          const dataIndex = Math.floor((i / numLines) * dataArray.length)
          const volume = dataArray[dataIndex] / 255
          const maxSpread = HEIGHT / 2 - 2 // Leave some margin

          // Make the last line (closest to mic) more dynamic
          const isLastLine = i === numLines - 1
          const baseHeight = 1 // Always show 1px base line
          const dynamicHeight = hasNoise
            ? isLastLine
              ? volume * maxSpread * 1.5
              : volume * maxSpread * 0.8 // Last line is more dynamic
            : 0 // No additional height when quiet

          ctx.fillStyle = `rgb(59, 130, 246)` // Blue color

          // Always draw the base line (1px height)
          ctx.fillRect(x - 0.5, CENTER_Y - baseHeight / 2, 1, baseHeight)

          // Draw dynamic lines that grow up and down from center when there's noise
          if (hasNoise && dynamicHeight > 0) {
            const lineWidth = 1

            // Top line (growing up from center)
            ctx.fillRect(x - lineWidth / 2, CENTER_Y - baseHeight / 2 - dynamicHeight, lineWidth, dynamicHeight)

            // Bottom line (growing down from center)
            ctx.fillRect(x - lineWidth / 2, CENTER_Y + baseHeight / 2, lineWidth, dynamicHeight)
          }

          x += lineSpacing
        }
      } else {
        // Static gray lines when not listening
        ctx.fillStyle = `rgb(156, 163, 175)` // Gray color

        for (let i = 0; i < numLines; i++) {
          const baseHeight = 1
          ctx.fillRect(x - 0.5, CENTER_Y - baseHeight / 2, 1, baseHeight)
          x += lineSpacing
        }
      }

      if (isListening) {
        animationFrameId.current = requestAnimationFrame(render)
      }
    }

    render()
  }

  return <canvas ref={canvasRef} width={40} height={20} className="rounded-sm" />
}

export default AudioVisualizer

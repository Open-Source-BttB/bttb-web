import React, { useEffect, useRef, useState } from 'react'

export const MicWaveVisualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const dataArrayRef = useRef<Uint8Array | null>(null)
  const animationFrameId = useRef<number | null>(null)

  const startVisualizer = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
    audioContextRef.current = audioCtx

    const source = audioCtx.createMediaStreamSource(stream)
    const analyser = audioCtx.createAnalyser()
    analyser.fftSize = 256

    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    source.connect(analyser)

    analyserRef.current = analyser
    dataArrayRef.current = dataArray

    setIsRecording(true)
    draw()
  }

  const draw = () => {
    if (!canvasRef.current || !analyserRef.current || !dataArrayRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const WIDTH = canvas.width
    const HEIGHT = canvas.height

    const analyser = analyserRef.current
    const dataArray = dataArrayRef.current

    const render = () => {
      if (!analyser || !dataArray) return

      // @ts-ignore
      analyser.getByteFrequencyData(dataArray)

      ctx.clearRect(0, 0, WIDTH, HEIGHT)

      const barWidth = (WIDTH / dataArray.length) * 1.5
      let x = 0

      for (let i = 0; i < dataArray.length; i++) {
        const barHeight = dataArray[i] / 2
        ctx.fillStyle = `rgb(${barHeight + 100}, 150, 255)`
        ctx.fillRect(x, HEIGHT - barHeight, barWidth, barHeight)
        x += barWidth + 1
      }

      animationFrameId.current = requestAnimationFrame(render)
    }

    render()
  }

  useEffect(() => {
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current)
      audioContextRef.current?.close()
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      <canvas ref={canvasRef} width={300} height={50} className="rounded-md bg-black" />
      <button
        onClick={startVisualizer}
        className="mt-2 rounded bg-blue-500 px-4 py-2 text-white"
        disabled={isRecording}
      >
        {isRecording ? 'Listening...' : 'Start Mic'}
      </button>
    </div>
  )
}

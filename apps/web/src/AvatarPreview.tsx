import { useEffect, useRef } from 'react'
import { paintPerson, previewPose, type Look, type PreviewMotion } from './avatar.ts'

export function Avatar({ look, sensei = false, facing = 'down', motion }: {
  look: Look; sensei?: boolean; facing?: 'down' | 'right' | 'up'; motion?: PreviewMotion
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const start = performance.now()
    let previous = ''
    function draw(context: CanvasRenderingContext2D) {
      const { stride, blink, inhale } = previewPose(motion ?? 'Pause', performance.now() - start)
      const frame = `${stride}:${blink}:${inhale}`
      if (previous === frame) return
      previous = frame
      context.clearRect(0, 0, 26, context.canvas.height)
      paintPerson((x, y, w, h, color) => {
        context.fillStyle = '#' + color.toString(16).padStart(6, '0')
        context.fillRect(x + 6, y + 4, w, h)
      }, facing, stride, look, sensei, blink, inhale)
    }
    draw(ctx)
    if (!motion || motion === 'Pause') return
    const timer = window.setInterval(() => draw(ctx), 50)
    return () => window.clearInterval(timer)
  }, [look, sensei, facing, motion])
  return <canvas className="avatar" ref={canvas} width={26} height={motion ? 29 : 26} aria-label={look.style + ' hairstyle, ' + look.color + ' outfit'} />
}

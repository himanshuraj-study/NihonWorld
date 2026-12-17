import { useEffect, useRef } from 'react'
import { paintPerson, type Look } from './avatar.ts'

export function Avatar({ look, sensei = false, facing = 'down' }: { look: Look; sensei?: boolean; facing?: 'down' | 'right' | 'up' }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, 26, 26)
    paintPerson((x, y, w, h, color) => {
      ctx.fillStyle = '#' + color.toString(16).padStart(6, '0')
      ctx.fillRect(x + 6, y + 4, w, h)
    }, facing, 0, look, sensei)
  }, [look, sensei, facing])
  return <canvas className="avatar" ref={canvas} width={26} height={26} aria-label={look.style + ' hairstyle, ' + look.color + ' outfit'} />
}

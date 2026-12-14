import { useEffect, useState } from 'react'
import { localDay } from './rewards.ts'

export function StudyTime({ active, minutes }: { active: boolean; minutes?: number }) {
  const [seconds, setSeconds] = useState(0)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let lastAction = Date.now()
    let previous = lastAction
    function tick() {
      const now = Date.now()
      const elapsed = now - previous
      const start = previous
      previous = now
      try {
        const key = 'nihonworld.study.' + localDay(now)
        let total = Number(localStorage.getItem(key)) || 0
        if (active && !document.hidden && document.hasFocus() && elapsed > 0 && elapsed < 6000) {
          const midnight = new Date(now).setHours(0, 0, 0, 0)
          const duration = Math.min(now, lastAction + 60000) - Math.max(start, midnight)
          if (duration > 0) {
            total += duration
            localStorage.setItem(key, String(total))
          }
        }
        setSeconds(Math.floor(total / 1000))
      } catch {
        setFailed(true)
      }
    }
    function resume() {
      if (Date.now() - lastAction > 60000) previous = Date.now()
      lastAction = Date.now()
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    const events = ['pointerdown', 'keydown', 'scroll', 'focus']
    events.forEach(event => window.addEventListener(event, resume))
    return () => {
      tick()
      window.clearInterval(timer)
      events.forEach(event => window.removeEventListener(event, resume))
    }
  }, [active])
  if (active || !minutes) return null
  if (failed) return <p>Study time unavailable in this browser.</p>
  return <p>Today · {Math.floor(seconds / 60)}m {seconds % 60}s of {minutes} min {seconds >= minutes * 60 && '✓ Target reached'}</p>
}

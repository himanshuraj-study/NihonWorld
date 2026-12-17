import { useEffect, useState } from 'react'
import { loadGuestLessons, uploadLessons, type LessonProgress } from './accountProgress.ts'

export function GuestLessonImport({ owner }: { owner: string }) {
  const [lessons, setLessons] = useState<LessonProgress>()
  const [state, setState] = useState<'idle' | 'declined' | 'saving' | 'saved' | 'failed'>('idle')
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    let active = true
    void loadGuestLessons().then(result => {
      if (active) setLessons(result)
    }).catch(() => {
      if (active) setStorageError(true)
    })
    return () => { active = false }
  }, [])

  async function requestImport() {
    if (!lessons || state === 'saving') return
    setState('saving')
    try {
      const importScores = Object.fromEntries(Object.entries(lessons)
        .map(([id, progress]) => [id, Math.round(progress.bestScore)]))
      await uploadLessons(owner, { import_scores: importScores })
      setState('saved')
    } catch {
      setState('failed')
    }
  }

  if (storageError) return <p role="status">Guest lessons couldn’t be read from this browser.</p>
  const count = Object.keys(lessons ?? {}).length
  if (count === 0) return null
  if (state === 'saved') return <p className="notice" role="status">Guest lesson scores copied. Your best scores are saved to this account.</p>
  if (state === 'declined') return <p role="status">Guest lessons stay in this browser.</p>

  return (
    <section className="notice" aria-label="Import guest lessons">
      <p>Copy this browser’s scores for {count} Hiragana {count === 1 ? 'lesson' : 'lessons'} to your account? Your higher scores are kept. Practice history and village rewards stay on this device.</p>
      {state === 'failed' && <p role="status">Couldn’t import your lessons. You can retry without duplicating progress.</p>}
      <div className="actions">
        <button className="primary" disabled={state === 'saving'} onClick={() => void requestImport()}>
          {state === 'saving' ? 'Importing…' : 'Import guest lessons'}
        </button>
        <button disabled={state === 'saving'} onClick={() => setState('declined')}>Not now</button>
      </div>
    </section>
  )
}

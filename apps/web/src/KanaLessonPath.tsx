import type { ReactNode } from 'react'
import { LessonScene } from './LessonScene.tsx'

export function KanaLessonPath({ label, entries }: {
  label: string
  entries: { id: string; label: string; kana: readonly string[]; state: string;
    locked?: boolean; status: ReactNode; open: () => void }[]
}) {
  return <ul className="lesson-list" aria-label={label}>
    {entries.map((row, index) => <li key={row.id}>
      <button disabled={row.locked} className={row.state} onClick={row.open}>
        <LessonScene index={index} />
        <span className="stamp" lang="ja">{row.kana[0]}</span>
        <span><em>Lesson {String(index + 1).padStart(2, '0')}</em>
          <strong>{row.label === 'vowels' ? 'Vowels' : row.label}</strong>
          <small lang="ja">{row.kana.join('  ')}</small>
        </span>
        <span className="status">{row.status}</span>
      </button>
    </li>)}
  </ul>
}

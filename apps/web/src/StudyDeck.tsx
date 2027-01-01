import { useRef, useState, useSyncExternalStore, type ReactElement } from 'react'
import './mobileStudy.css'

const query = '(max-width: 780px)'
function subscribe(update: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}
function narrow() { return window.matchMedia(query).matches }

export function StudyDeck({ children, labels, label, className, id, onMove, stroke }: {
  stroke?: string | null
  children: ReactElement[]; labels?: string[]; label: string; className: string; id?: string; onMove?: () => void
}) {
  const mobile = useSyncExternalStore(subscribe, narrow, () => false)
  const [offset, setOffset] = useState(0)
  const controls = useRef<HTMLDivElement>(null)
  const size = labels ? 1 : 5
  const selected = stroke && labels ? labels.indexOf(stroke) : -1
  const start = selected >= 0 ? selected : offset < children.length ? offset : 0
  const end = Math.min(start + size, children.length)
  function move(index: number) {
    onMove?.()
    setOffset(index)
  }
  return <>
    {mobile && children.length > size && <div ref={controls} tabIndex={-1} className="deck-controls" role="group" aria-label={label + ' navigation'}>
      {labels && <div className="deck-strip">
        {labels.map((text, i) => <button key={i} lang="ja" aria-pressed={start === i}
          onClick={() => move(i)}>{text}</button>)}
      </div>}
      <button disabled={!start} onClick={() => move(start - size)}>← Prev</button>
      <span role="status">{labels ? 'Card ' + end : (start + 1) + '–' + end} of {children.length}</span>
      <button disabled={end === children.length} onClick={() => move(end)}>Next →</button>
    </div>}
    <ul id={id} className={className} aria-label={label}>
      {mobile ? children.slice(start, end) : children}
    </ul>
    {mobile && !labels && end < children.length && <button className="deck-more" onClick={() => {
      move(end)
      controls.current?.focus({ preventScroll: true })
      controls.current?.scrollIntoView({ block: 'start' })
    }}>Next words →</button>}
  </>
}

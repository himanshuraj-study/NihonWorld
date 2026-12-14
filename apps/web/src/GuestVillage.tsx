import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Look } from './avatar.ts'
import type { mountVillage } from './villageScene.ts'
import { canTalkToTeacher, moveInVillage, stepDuration, teacher, type Direction, type VillagePosition } from './villageMap.ts'

const keyDirections: Record<string, Direction | undefined> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
}
const controls = [
  ['up', '↑'], ['left', '←'], ['down', '↓'], ['right', '→'],
] as const

type GuestVillageProps = {
  look: Look
  position: VillagePosition
  onMove: (update: (previous: VillagePosition) => VillagePosition) => void
  questUnlocked: boolean
  onTalk: () => void
  onClose: () => void
}

export function GuestVillage({ look, position, onMove, questUnlocked, onTalk, onClose }: GuestVillageProps) {
  const parent = useRef<HTMLDivElement>(null)
  const renderer = useRef<ReturnType<typeof mountVillage> | null>(null)
  const currentPosition = useRef(position)
  const heading = useRef<HTMLHeadingElement>(null)
  const [mapState, setMapState] = useState<'loading' | 'ready' | 'error'>('loading')
  const nearby = canTalkToTeacher(position)

  useEffect(() => {
    parent.current?.focus({ preventScroll: true })
    let active = true
    void import('./villageScene.ts').then(({ mountVillage: mount }) => {
      if (!active || !parent.current) return
      renderer.current = mount(parent.current, currentPosition.current, look, () => {
        if (active) setMapState('ready')
      })
    }).catch(() => {
      if (active) setMapState('error')
    })
    return () => {
      active = false
      renderer.current?.destroy()
      renderer.current = null
    }
  }, [look])

  useEffect(() => {
    currentPosition.current = position
    renderer.current?.move(position)
  }, [position])

  const lastStep = useRef(-Infinity)
  function move(direction: Direction) {
    if (performance.now() - lastStep.current < stepDuration) return
    if (moveInVillage(position, direction) === position) return
    lastStep.current = performance.now()
    onMove(previous => moveInVillage(previous, direction))
  }

  function playKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const direction = keyDirections[event.key]
    if (direction) {
      event.preventDefault()
      move(direction)
    }
    if (event.key === 'Enter' && nearby && questUnlocked) {
      event.preventDefault()
      onTalk()
    }
  }

  return (
    <main className="welcome">
      <p className="eyebrow">Village</p>
      <h1 ref={heading} tabIndex={-1}>School square</h1>
      <p id="village-help">Use the arrow keys, WASD or the pad to reach the teacher in gold.</p>
      <div
        className="village-map"
        ref={parent}
        tabIndex={0}
        role="region"
        aria-label="Village map"
        aria-describedby="village-help village-position"
        onKeyDown={playKey}
      />
      {mapState === 'loading' && <p role="status">Loading the village map…</p>}
      {mapState === 'error' && <p role="status">The map could not load. You can still navigate using the move buttons and tile positions below.</p>}
      <div className="village-controls" role="group" aria-label="Move through village">
        {controls.map(([direction, arrow]) => (
          <button key={direction} className={`move-${direction}`} aria-label={`Move ${direction}`} onClick={() => move(direction)}>{arrow}</button>
        ))}
      </div>
      <p id="village-position" className="village-position">
        Your tile · Column {position.x + 1}, row {position.y + 1}. Teacher · Column {teacher.x + 1}, row {teacher.y + 1}.
      </p>
      <p className="notice" role="status">
        {!nearby && 'Walk up to the schoolteacher to talk.'}
        {nearby && questUnlocked && 'The schoolteacher is ready to talk. Choose Talk to teacher or press Enter on the map.'}
        {nearby && !questUnlocked && '“Finish the vowels assessment and I’ll have a task for you.”'}
      </p>
      <div className="actions">
        <button className="primary" disabled={!nearby || !questUnlocked} onClick={onTalk}>Talk to teacher</button>
        <button onClick={onClose}>Back to lessons</button>
      </div>
    </main>
  )
}

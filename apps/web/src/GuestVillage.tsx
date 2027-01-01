import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Look } from './avatar.ts'
import type { mountVillage } from './villageScene.ts'
import { canTalkToTeacher, moveInVillage, nearGuide, stepDuration, teacher, trailStop, type Direction, type VillagePosition } from './villageMap.ts'
import { lessons } from './vowels.ts'
import { beside, guide, walkTo, villageSize } from './villageMap.ts'
import { neighbours, type Neighbour } from './neighbours.ts'
import { useStamps } from './sideQuestSync.ts'
import { NeighbourQuest } from './NeighbourQuest.tsx'
import './villagePhone.css'
import { lighting, villageLight, type Light } from './villageLight.ts'
import { syncVillagePresence, type VillagePeer } from './villagePresence.ts'

const keyDirections: Record<string, Direction | undefined> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
}
const controls = [
  ['up', '↑'], ['left', '←'], ['down', '↓'], ['right', '→'],
] as const
const residents = [{ ...teacher, name: 'Sensei' }, { ...guide, name: 'Aoi' }, ...neighbours]

type GuestVillageProps = {
  owner: string | null
  look: Look
  position: VillagePosition
  onMove: (position: VillagePosition) => void
  questUnlocked: boolean
  trailOpen: boolean
  ambienceEnabled: boolean
  onGuide: () => void
  onTalk: () => void
  onClose: () => void
}

export function GuestVillage({ owner, look, position, onMove, questUnlocked, trailOpen, ambienceEnabled, onGuide, onTalk, onClose }: GuestVillageProps) {
  const shared = Boolean(owner)
  const stamps = useStamps(owner)
  const [lightingMode, setLightingMode] = useState<Light | 'Auto'>('Auto')
  const [localLight, setLocalLight] = useState(() => villageLight(new Date().getHours()))
  const mode = lightingMode === 'Auto' ? localLight : lightingMode
  useEffect(() => {
    const timer = window.setInterval(() => setLocalLight(villageLight(new Date().getHours())), 60000)
    return () => window.clearInterval(timer)
  }, [])
  const [visitor, setVisitor] = useState<Neighbour>()
  const [destination, setDestination] = useState<(VillagePosition & { name: string })>()
  const neighbour = neighbours.find(n => beside(n, position))
  const [revealed, setRevealed] = useState(false)
  const stop = trailOpen ? trailStop(position) : null
  const word = stop === null ? null : lessons['hiragana-k-row'].cards[stop === 0 ? 1 : 4]
  const parent = useRef<HTMLDivElement>(null)
  const renderer = useRef<ReturnType<typeof mountVillage> | null>(null)
  const done = neighbours.filter(person => stamps.collected(person.id)).map(person => person.id)
  const display = useRef({ mode, done, questUnlocked })
  useEffect(() => {
    display.current = { mode, done, questUnlocked }
    renderer.current?.updateSquare(mode, done, questUnlocked)
  })
  const currentPosition = useRef(position)
  const peers = useRef<VillagePeer[]>([])
  const [peerCount, setPeerCount] = useState(0)
  const [presenceFailed, setPresenceFailed] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const [mapState, setMapState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [playingAmbience, setPlayingAmbience] = useState(false)
  const audioContext = useRef<AudioContext | undefined>(undefined)
  const ambienceNodes = useRef<AudioNode[]>([])
  const atGuide = nearGuide(position)
  const nearby = canTalkToTeacher(position)
  const interaction = word ? (stop === 0 ? 'lower-sign' : 'upper-sign')
    : atGuide ? (trailOpen ? 'aoi' : null)
      : nearby && questUnlocked ? 'sensei' : neighbour?.id ?? null
  const currentInteraction = useRef<Parameters<ReturnType<typeof mountVillage>['markInteraction']>[0]>(interaction)

  useEffect(() => {
    currentInteraction.current = interaction
    renderer.current?.markInteraction(interaction)
  }, [interaction])

  useEffect(() => {
    if (!shared) return
    let active = true
    let timer: number
    async function sync() {
      try {
        const players = await syncVillagePresence(currentPosition.current)
        if (!active) return
        peers.current = players
        renderer.current?.showPeers(players)
        setPeerCount(players.length)
        setPresenceFailed(false)
      } catch {
        if (!active) return
        peers.current = []
        renderer.current?.showPeers([])
        setPresenceFailed(true)
      }
      if (active) timer = window.setTimeout(() => void sync(), 700)
    }
    void sync()
    return () => { active = false; window.clearTimeout(timer) }
  }, [shared])

  useEffect(() => () => {
    ambienceNodes.current.forEach(node => { try { (node as AudioScheduledSourceNode).stop() } catch {} })
    void audioContext.current?.close()
  }, [])

  async function toggleAmbience() {
    if (playingAmbience) {
      ambienceNodes.current.forEach(node => { try { (node as AudioScheduledSourceNode).stop() } catch {} })
      ambienceNodes.current = []
      setPlayingAmbience(false)
      void audioContext.current?.close()
      audioContext.current = undefined
      return
    }
    if (!ambienceEnabled) return
    const context = new AudioContext()
    audioContext.current = context
    await context.resume()
    const master = context.createGain()
    master.gain.value = .028
    master.connect(context.destination)
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 520
    filter.connect(master)
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * .35
    const wind = context.createBufferSource()
    wind.buffer = buffer
    wind.loop = true
    wind.connect(filter)
    wind.start()
    const tone = context.createOscillator()
    tone.type = 'sine'
    tone.frequency.value = 174
    const toneGain = context.createGain()
    toneGain.gain.value = .16
    tone.connect(toneGain).connect(master)
    tone.start()
    ambienceNodes.current = [wind, tone]
    setPlayingAmbience(true)
  }

  useEffect(() => {
    parent.current?.focus({ preventScroll: true })
    let active = true
    void import('./villageScene.ts').then(({ mountVillage: mount }) => {
      if (!active || !parent.current) return
      renderer.current = mount(parent.current, currentPosition.current, look, trailOpen, () => {
        if (!active) return
        renderer.current?.markInteraction(currentInteraction.current)
        const settings = display.current
        renderer.current?.updateSquare(settings.mode, settings.done, settings.questUnlocked)
        renderer.current?.showPeers(peers.current)
        setMapState('ready')
      })
    }).catch(() => {
      if (active) setMapState('error')
    })
    return () => {
      active = false
      renderer.current?.destroy()
      renderer.current = null
    }
  }, [look, trailOpen])

  useEffect(() => {
    currentPosition.current = position
    renderer.current?.move(position)
  }, [position])

  const lastStep = useRef(-Infinity)
  const heldPointer = useRef<number | null>(null)
  const repeatTimer = useRef<number | undefined>(undefined)
  const [heldDirection, setHeldDirection] = useState<Direction | null>(null)

  useEffect(() => {
    if (!destination) return
    const next = walkTo(position, destination, trailOpen)?.[0]
    const timer = window.setTimeout(() => {
      if (!next) return setDestination(undefined)
      currentPosition.current = next
      lastStep.current = performance.now()
      setRevealed(false)
      onMove(next)
    }, Math.max(0, lastStep.current + stepDuration + 15 - performance.now()))
    return () => window.clearTimeout(timer)
  }, [destination, position, trailOpen, onMove])

  function move(direction: Direction) {
    setDestination(undefined)
    if (performance.now() - lastStep.current < stepDuration) return
    const next = moveInVillage(currentPosition.current, direction, trailOpen)
    if (next === currentPosition.current) return
    lastStep.current = performance.now()
    currentPosition.current = next
    setRevealed(false)
    onMove(next)
  }

  useEffect(() => {
    function release() {
      window.clearInterval(repeatTimer.current)
      heldPointer.current = null
      setHeldDirection(null)
    }
    function onVisibilityChange() {
      if (document.hidden) release()
    }
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearInterval(repeatTimer.current)
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  function startWalking(event: PointerEvent<HTMLButtonElement>, direction: Direction) {
    if (event.button !== 0 || heldPointer.current !== null) return
    event.currentTarget.setPointerCapture(event.pointerId)
    heldPointer.current = event.pointerId
    setHeldDirection(direction)
    move(direction)
    repeatTimer.current = window.setInterval(() => move(direction), stepDuration + 20)
  }

  function stopWalking(event: PointerEvent<HTMLButtonElement>) {
    if (heldPointer.current !== event.pointerId) return
    window.clearInterval(repeatTimer.current)
    heldPointer.current = null
    setHeldDirection(null)
  }

  function visit(person: typeof residents[number]) {
    if (!beside(position, person)) {
      setDestination(person)
      return
    }
    setDestination(undefined)
    if ('id' in person) setVisitor(person)
    else if (person.name === 'Sensei' && questUnlocked) onTalk()
    else if (person.name === 'Aoi' && trailOpen) onGuide()
  }

  function playKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const direction = keyDirections[event.key]
    if (direction) {
      event.preventDefault()
      move(direction)
    }
    if (event.key === 'Enter' && destination) return
    if (event.key === 'Enter' && neighbour) {
      event.preventDefault()
      setDestination(undefined)
      setVisitor(neighbour)
    } else if (event.key === 'Enter' && word) {
      event.preventDefault()
      setRevealed(true)
    } else if (event.key === 'Enter' && interaction === 'aoi') {
      event.preventDefault()
      onGuide()
    } else if (event.key === 'Enter' && interaction === 'sensei') {
      event.preventDefault()
      onTalk()
    }
  }

  return (
    <main className="welcome village-screen">
      <header className="village-header">
        <div>
          <p className="eyebrow">Village</p>
          <h1 ref={heading} tabIndex={-1}>School square</h1>
        </div>
        <button onClick={onClose}>Back to lessons</button>
      </header>
      <p id="village-help">Tap a villager or their name to walk over. Hold an arrow to move.
        <span> Use WASD or arrow keys and press Enter to interact.</span></p>
      <div className="square-toolbar">
        <select aria-label="Village lighting" value={lightingMode} onChange={event => setLightingMode(event.target.value as Light | 'Auto')}>
          <option value="Auto">Auto · {localLight}</option>
          {Object.keys(lighting).map(name => <option key={name}>{name}</option>)}
        </select>
        <button className="ambience-toggle" disabled={!ambienceEnabled} aria-pressed={playingAmbience} onClick={() => void toggleAmbience()}>
          {playingAmbience ? '♫ Sound on' : ambienceEnabled ? '♫ Play ambience' : '♫ Off in settings'}
        </button>
      </div>
      <div
        className="village-map"
        ref={parent}
        tabIndex={0}
        role="region"
        aria-label="Village map"
        aria-describedby="village-help village-position"
        onClick={event => {
          const rect = parent.current?.querySelector('canvas')?.getBoundingClientRect()
          if (!rect || !rect.width || !rect.height) return
          const x = (event.clientX - rect.left) * villageSize.columns / rect.width
          const y = (event.clientY - rect.top) * villageSize.rows / rect.height
          const hit = residents.find(npc => {
            const shop = 'id' in npc && (npc.id === 'cafe' || npc.id === 'konbini')
            return Math.abs(x - npc.x - .5) < (shop ? 1.12 : .95)
              && y > npc.y - (shop ? 1.45 : .8) && y < npc.y + 1.2
          })
          if (hit) visit(hit)
        }}
        onKeyDown={playKey}
      />
      {mapState === 'loading' && <p role="status">Loading the village map…</p>}
      {mapState === 'error' && <p role="status">The map could not load. You can still navigate using the move buttons and tile positions below.</p>}
      <div className="village-dock">
        <div className="village-controls" role="group" aria-label="Move through village">
          {controls.map(([direction, arrow]) => (
            <button key={direction} className={`move-${direction}`} aria-label={`Move ${direction}`}
              data-held={heldDirection === direction}
              onPointerDown={event => startWalking(event, direction)} onPointerUp={stopWalking}
              onPointerCancel={stopWalking} onLostPointerCapture={stopWalking}
              onContextMenu={event => event.preventDefault()}
              onClick={event => { if (event.detail === 0) move(direction) }}>{arrow}</button>
          ))}
        </div>
        <section className="village-interaction" aria-label="Nearby activity">
          {destination ? <button onClick={() => setDestination(undefined)}>Walking to {destination.name} · Stop</button>
            : neighbour ? <><p>{neighbour.stamp} {neighbour.title}</p>
              <button className="village-talk" onClick={() => setVisitor(neighbour)}>Talk to {neighbour.name}</button></> : word ? (
            <div className="trail-reading">
              <p className="trail-stop-label">North trail · Stop {stop === 0 ? '1' : '2'} of 2</p>
              <p className="trail-reading-word" lang="ja">{word.word}</p>
              <div id="trail-reading-answer" className="trail-reading-answer" role="status">
                {revealed && <><span>{word.wordReading}</span> <strong>{word.meaning}</strong></>}
              </div>
              <p className="trail-direction">{stop === 0 ? '↑ Walk north to the next sign' : '↓ Walk south to the square'}</p>
            </div>
          ) : <p role="status">
            {!word && atGuide && (trailOpen ? 'Aoi has a word game for you.' : 'Aoi says “Come back when you’ve passed the K-row!”')}
            {!word && !atGuide && nearby && (questUnlocked
              ? 'Sensei is ready to talk.'
              : 'Pass the vowels assessment to unlock Sensei’s quest.')}
            {!word && !atGuide && !nearby && (trailOpen
              ? 'Follow the north path to meet Aoi, or walk up to Sensei.'
              : 'Walk up to Sensei in front of the school. Pass the K-row assessment to open the north trail.')}
          </p>}
          {destination || neighbour ? null : word ? <button className="village-talk" aria-controls="trail-reading-answer" aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>
            {revealed ? 'Hide reading' : 'Reveal reading'}
          </button> : interaction === 'aoi' ? (
            <button className="village-talk" onClick={onGuide}>Talk to Aoi</button>
          ) : interaction === 'sensei' ? (
            <button className="village-talk" onClick={onTalk}>Talk to Sensei</button>
          ) : null}
        </section>
      </div>
      <nav className="village-visits" aria-label="Walk to a villager">
        <b>Walk to a villager</b>
        <small className="square-key"><b>!</b> Quest available　<span>✓</span> Stamp collected</small>
        <div>{residents.map(person =>
          <button key={person.name} aria-pressed={destination?.name === person.name || (!destination && beside(position, person))}
            onClick={() => visit(person)}>
            <span aria-hidden="true">{'stamp' in person ? person.stamp : person.name === 'Aoi' ? '🌸' : '📜'}</span>
            {person.name}{'id' in person && stamps.collected(person.id) && ' ✓'}
          </button>)}</div>
      </nav>
      {stamps.failed && <p role="status">Account stamps unavailable. Reopen the village to refresh.</p>}
      {visitor && <NeighbourQuest person={visitor} owner={owner} onSaved={stamps.add} close={() => {
        setVisitor(undefined)
        parent.current?.focus({ preventScroll: true })
      }} />}
      <p id="village-position" className="village-position">
        Your tile · Column {position.x + 1}, row {position.y + 1}. Teacher · Column {teacher.x + 1}, row {teacher.y + 1}.
      </p>
      {shared && <p>{presenceFailed ? 'Shared presence unavailable. Reconnecting…' :
        `${peerCount} other ${peerCount === 1 ? 'player' : 'players'} nearby`}</p>}
    </main>
  )
}

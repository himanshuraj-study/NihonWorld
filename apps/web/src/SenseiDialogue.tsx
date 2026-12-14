import { useEffect, useRef, useState } from 'react'

export function SenseiDialogue({ name, onQuest, onClose }: {
  name: string
  onQuest: () => void
  onClose: () => void
}) {
  const [topic, setTopic] = useState<'intro' | 'board' | 'trip'>('intro')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [topic])
  const lines = {
    intro: 'Welcome back! A few kana have faded from the school noticeboard.',
    board: 'The notice shares three words for our class trip. Could you restore the first sound in each one?',
    trip: 'First, we will meet in the morning. Then we will go to the station and travel to the sea!',
  }
  return (
    <main className="welcome sensei-screen">
      <p className="eyebrow">Village / School</p>
      <h1 ref={heading} tabIndex={-1}>A word with Sensei</h1>
      <section className="dialogue-card" aria-live="polite">
        <span className="sensei-avatar" aria-hidden="true">師</span>
        <div><strong>Sensei</strong><p className="sensei-line">{lines[topic]}</p></div>
      </section>
      {topic === 'intro' && (
        <div className="actions">
          <button className="primary" onClick={() => setTopic('board')}>Tell me about the noticeboard</button>
          <button onClick={() => setTopic('trip')}>Where are we going?</button>
          <button onClick={onClose}>Maybe later</button>
        </div>
      )}
      {topic === 'board' && (
        <div className="actions">
          <button className="primary" onClick={onQuest}>I’ll restore the words</button>
          <button onClick={() => setTopic('trip')}>Where are we going?</button>
          <button onClick={onClose}>Maybe later</button>
        </div>
      )}
      {topic === 'trip' && (
        <div className="actions">
          <button className="primary" onClick={() => setTopic('board')}>Let’s fix the noticeboard</button>
          <button onClick={onClose}>Goodbye for now</button>
        </div>
      )}
      <p className="sensei-player">Learner · <span>{name || 'Guest'}</span></p>
    </main>
  )
}

import { useState } from 'react'
import { Avatar } from './AvatarPreview.tsx'
import { hair, outfits } from './avatar.ts'
import { earnedLook, outfitRewards } from './rewards.ts'

import { goals, saveSettings, type Settings } from './settings.ts'

export function GuestSettings({ settings, completed, onSave }: {
  settings: Settings; completed: number; onSave: (value: Settings) => void
}) {
  const [draft, setDraft] = useState(settings)
  const preview = earnedLook(draft.look, completed)
  const [message, setMessage] = useState('')
  function change(values: Partial<Settings>) {
    setMessage('')
    setDraft({ ...draft, ...values })
  }
  return (
    <details open className="notice">
      <summary>Guest settings · {settings.name || 'Guest'} · {settings.minutes} min/day</summary>
      <form className="guest-settings" onSubmit={event => {
        event.preventDefault()
        const value = { ...draft, name: draft.name.trim() }
        try {
          saveSettings(value)
          onSave(value)
          setDraft(value)
          setMessage('Saved in this browser.')
        } catch {
          setMessage('Couldn’t save settings. Check browser storage and try again.')
        }
      }}>
        <div className="wardrobe">
          <Avatar look={preview} />
          <div>
            <div role="group" aria-label="Hairstyle">
              {(Object.keys(hair) as Array<keyof typeof hair>).map(style =>
                <button key={style} type="button" aria-pressed={draft.look.style === style}
                  onClick={() => change({ look: { ...draft.look, style } })}>{style}</button>)}
            </div>
            <div role="group" aria-label="Outfit color">
              {(Object.keys(outfits) as Array<keyof typeof outfits>).map(color => {
                const locked = outfitRewards.find(item => item.color === color && completed < item.required)
                const label = locked ? `${color} · Earn the ${locked.badge} badge to unlock` : color
                return <button key={color} type="button" title={label} aria-label={label} disabled={Boolean(locked)} aria-pressed={preview.color === color}
                  onClick={() => change({ look: { ...draft.look, color } })}>
                  <span style={{ backgroundColor: '#' + outfits[color].toString(16) }} />
                  {color}
                </button>
              })}
            </div>
            {outfitRewards.map(item => <small key={item.color} className="outfit-goal">
              {item.color} · {completed >= item.required ? 'Unlocked' :
                item.required === 1 ? 'Pass your first lesson' : `${completed}/${item.required} lessons passed`}
            </small>)}
          </div>
        </div>
        <label>Display name <input value={draft.name} maxLength={30} placeholder="Guest"
          onChange={event => change({ name: event.target.value })} /></label>
        <label>Daily study target <select value={draft.minutes} onChange={event => change({ minutes: Number(event.target.value) })}>
          {goals.map(goal => <option key={goal} value={goal}>{goal} minutes</option>)}
        </select></label>
        <label><input type="checkbox" checked={draft.romaji} onChange={event => change({ romaji: event.target.checked })} /> Show Romaji when opening a lesson</label>
        <label><input type="checkbox" checked={draft.audio} onChange={event => change({ audio: event.target.checked })} /> Play the first kana when opening a lesson</label>
        <label><input type="checkbox" checked={draft.ambience} onChange={event => change({ ambience: event.target.checked })} /> Enable optional village ambience</label>
        <button className="primary">Save settings</button>
        <p role="status">{message}</p>
      </form>
    </details>
  )
}

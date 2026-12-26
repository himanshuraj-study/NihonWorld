import { useState } from 'react'
import { Avatar } from './AvatarPreview.tsx'
import { hair, outfits, type PreviewMotion } from './avatar.ts'
import { earnedLook, outfitRewards } from './rewards.ts'

import { goals, saveSettings, type Settings } from './settings.ts'

const presets = [
  { name: 'Haru', look: { style: 'Crop', color: 'Sky' } },
  { name: 'Hana', look: { style: 'Bob', color: 'Sakura' } },
  { name: 'Ren', look: { style: 'Bun', color: 'Jade' } },
] as const

export function GuestSettings({ settings, completed, guest, onSave, onCancel, syncProfile }: {
  settings: Settings; completed: number; guest: boolean; onSave: (value: Settings) => void
  onCancel?: () => void
  syncProfile?: (value: Settings) => Promise<void>
}) {
  const [facing, setFacing] = useState<'down' | 'right' | 'up'>('down')
  const [motion, setMotion] = useState<PreviewMotion>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Pause' : 'Idle')
  const [draft, setDraft] = useState(settings)
  const preview = earnedLook(draft.look, completed)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  function change(values: Partial<Settings>) {
    setMessage('')
    setDraft({ ...draft, ...values })
  }
  return (
      <form className="guest-settings" onSubmit={async event => {
        event.preventDefault()
        if (saving) return
        const value = { ...draft, name: draft.name.trim() }
        setSaving(true)
        try {
          if (syncProfile) await syncProfile(value)
          else saveSettings(value)
          onSave(value)
          setDraft(value)
          setMessage(syncProfile ? 'Saved to your account.' : 'Saved in this browser.')
        } catch {
          setMessage(syncProfile ? 'Couldn’t sync your profile. Try again.' : 'Couldn’t save settings. Check browser storage and try again.')
        } finally {
          setSaving(false)
        }
      }}>
        {guest && <section className="wardrobe settings-section">
          <h3>{onCancel ? 'Customize avatar' : 'Guest profile'}</h3>
          <label>Display name <input value={draft.name} maxLength={30} placeholder={syncProfile ? 'Learner profile' : 'Guest'}
            onChange={event => change({ name: event.target.value })} /></label>
          <div className="portrait">
            <Avatar look={preview} facing={facing} motion={onCancel ? motion : undefined} />
            <strong>{draft.name.trim() || (syncProfile ? 'Learner profile' : 'Guest')}</strong>
          </div>
          {onCancel && <>
            <div role="group" aria-label="Preview angle">
              {(['down', 'right', 'up'] as const).map(direction =>
                <button key={direction} type="button" aria-pressed={direction === facing}
                  onClick={() => setFacing(direction)}>{{ down: 'Front', right: 'Side', up: 'Back' }[direction]}</button>)}
            </div>
            <div role="group" aria-label="Preview animation">
              {(['Idle', 'Walk', 'Pause'] as const).map(mode =>
                <button key={mode} type="button" aria-pressed={motion === mode}
                  onClick={() => setMotion(mode)}>{mode}</button>)}
            </div>
            <strong>Avatar presets</strong>
            <div role="group" aria-label="Avatar presets" className="avatar-presets">
              {presets.map(({ name, look }) =>
                <button key={name} type="button" aria-label={name} aria-pressed={look.style === preview.style && look.color === preview.color}
                  onClick={() => change({ look })}><Avatar look={look} />{name}</button>)}
            </div>
            <p className="look-caption" aria-live="polite">{preview.style} hair · {preview.color} outfit</p>
          </>}
          <div>
            <strong>Hairstyle</strong>
            <div role="group" aria-label="Hairstyle">
              {(Object.keys(hair) as Array<keyof typeof hair>).map(style =>
                <button key={style} type="button" aria-pressed={draft.look.style === style}
                  onClick={() => change({ look: { ...draft.look, style } })}>{style}</button>)}
            </div>
            <strong>Outfit color</strong>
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
        </section>}
        {!onCancel && <div className="settings-preferences">
          <section className="study-options settings-section">
            <h3>Learning</h3>
            <strong>Daily goal in minutes</strong>
            <div role="group" aria-label="Daily goal in minutes">
              {goals.map(goal => <button key={goal} type="button" aria-pressed={draft.minutes === goal}
                onClick={() => change({ minutes: goal })}>{goal}</button>)}
            </div>
            <label><input type="checkbox" checked={draft.romaji} onChange={event => change({ romaji: event.target.checked })} /> Show Romaji when opening a lesson</label>
            <label><input type="checkbox" checked={draft.audio} onChange={event => change({ audio: event.target.checked })} /> Play the first kana when opening a lesson</label>
          </section>
          <section className="study-options settings-section">
            <h3>{guest ? 'Display and sound' : 'Display'}</h3>
            <label><input type="checkbox" checked={draft.largeText} onChange={event => change({ largeText: event.target.checked })} /> Use larger text</label>
            {guest && <label><input type="checkbox" checked={draft.ambience} onChange={event => change({ ambience: event.target.checked })} /> Allow village ambience</label>}
          </section>
        </div>}
        <button className="primary" disabled={saving}>{saving ? 'Saving…' : onCancel ? 'Save profile' : 'Save settings'}</button>
        {onCancel && <button type="button" disabled={saving} onClick={onCancel}>Cancel</button>}
        <p role="status">{message}</p>
      </form>
  )
}

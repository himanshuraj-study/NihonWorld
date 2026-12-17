import { defaultLook, readLook } from './avatar.ts'

const key = 'nihonworld.guest.settings'
export function saveSettings(value: Settings) {
  localStorage.setItem(key, JSON.stringify(value))
}
export const goals = [5, 10, 15, 30]
const defaults = { name: '', minutes: 10, romaji: true, audio: false, ambience: false, largeText: false, look: defaultLook }
export type Settings = typeof defaults

export function loadSettings(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    return {
      name: typeof saved?.name === 'string' ? saved.name.slice(0, 30) : '',
      minutes: goals.includes(saved?.minutes) ? saved.minutes : defaults.minutes,
      romaji: saved?.romaji !== false,
      look: readLook(saved?.look),
      audio: saved?.audio === true,
      ambience: saved?.ambience === true,
      largeText: saved?.largeText === true,
    }
  } catch {
    return defaults
  }
}

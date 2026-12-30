import { createContext, useContext } from 'react'

export const SenseiPlayer = createContext<{ current: (() => void) | null } | null>(null)

export function useStopSenseiAudio() {
  const playerRef = useContext(SenseiPlayer)
  return () => playerRef?.current?.()
}

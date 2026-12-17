import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './auth.ts'

export type RequestPreview = (action: 'chat' | 'quiz' | 'voice') => Promise<boolean>

export function useSenseiAllowance(owner: string | null) {
  const [remaining, setRemaining] = useState<number>()
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const version = useRef(0)

  const check = useCallback(async (action: Parameters<RequestPreview>[0] | 'status') => {
    if (!owner) return true
    if (pending.current) return false
    const spend = action !== 'status'
    const id = ++version.current
    if (spend) {
      pending.current = true
      setBusy(true)
    }
    try {
      if (!supabase) throw new Error()
      const { data, error } = await supabase.rpc('sensei_allowance', { owner, action })
      if (error || !Number.isInteger(data) || data < -1 || data > 5) throw new Error()
      if (id === version.current) {
        setRemaining(Math.max(0, data))
        setFailed(false)
      }
      return data >= 0
    } catch {
      if (id === version.current) setFailed(true)
      return false
    } finally {
      if (spend) {
        pending.current = false
        setBusy(false)
      }
    }
  }, [owner])

  useEffect(() => {
    if (!owner) return
    const refresh = () => { void check('status') }
    refresh()
    window.addEventListener('focus', refresh)
    const timer = window.setInterval(refresh, 60000)
    return () => {
      window.removeEventListener('focus', refresh)
      window.clearInterval(timer)
    }
  }, [owner, check])

  return { remaining, failed, busy, check }
}

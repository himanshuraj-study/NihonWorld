import { createClient } from '@supabase/supabase-js'
import { readAuthCallback } from './authCallback.ts'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

function configuredAuth() {
  if (!url || !key?.startsWith('sb_publishable_')) return null
  try {
    if (new URL(url).protocol !== 'https:') return null
    return createClient(url, key, { auth: { flowType: 'pkce' } })
  } catch {
    return null
  }
}

export const initialAuthCallback = readAuthCallback(new URL(window.location.href))
export const supabase = configuredAuth()
export const auth = supabase?.auth

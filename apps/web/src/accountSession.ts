import type { AuthChangeEvent, Session } from '@supabase/supabase-js'

type LearnerSession = Pick<Session, 'user'>

export type AccountSession = {
  session: LearnerSession | null | undefined
  awaitingCallback: boolean
  recoveryOwner: string | null
}

export function applyAccountSession(state: AccountSession, event: AuthChangeEvent, session: LearnerSession | null): AccountSession {
  if (event === 'PASSWORD_RECOVERY' && state.awaitingCallback && session) {
    return { session, awaitingCallback: false, recoveryOwner: session.user.id }
  }
  return {
    ...state,
    session,
    awaitingCallback: state.awaitingCallback && event !== 'SIGNED_IN' && event !== 'SIGNED_OUT',
  }
}

export function accountHome(state: AccountSession) {
  if (state.recoveryOwner) return { kind: 'recovery', owner: state.recoveryOwner } as const
  if (state.session === undefined || state.awaitingCallback) return { kind: 'checking' } as const
  return state.session?.user
    ? { kind: 'account', user: state.session.user } as const
    : { kind: 'guest' } as const
}

export function accountDisplayName(savedName?: string, signupName?: unknown) {
  return savedName?.trim() || (typeof signupName === 'string' ? signupName.trim().slice(0, 30) : '') || 'Learner profile'
}

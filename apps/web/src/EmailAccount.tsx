import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { GuestLessonImport } from './GuestLessonImport.tsx'

export function EmailAccount({ auth, initialCreate = false, onGuest, onStudy }: {
  auth: SupabaseClient['auth']
  initialCreate?: boolean
  onGuest: () => void
  onStudy: (owner: string) => void
}) {
  const [session, setSession] = useState<Session | null>()
  const [create, setCreate] = useState(initialCreate)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [importOwner, setImportOwner] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const { data: { subscription } } = auth.onAuthStateChange((_event, current) => setSession(current))
    return () => subscription.unsubscribe()
  }, [auth])

  useEffect(() => { heading.current?.focus() }, [session?.user.id, create])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const body = new FormData(form)
    const email = String(body.get('email')).trim()
    const password = String(body.get('password'))
    setBusy(true)
    setMessage('')
    try {
      const { data, error } = create
        ? await auth.signUp({
          email, password,
          options: { emailRedirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).href },
        })
        : await auth.signInWithPassword({ email, password })
      if (error) {
        setMessage(error.message)
        return
      }
      form.reset()
      if (create && !data.session) {
        setCreate(false)
        setMessage('Check your inbox for a confirmation link. Open it in this browser to finish creating your account.')
      }
    } catch {
      setMessage('Couldn’t reach the sign-in service. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setMessage('')
    try {
      const { error } = await auth.signOut({ scope: 'local' })
      if (error) setMessage('Couldn’t sign out. Try again.')
      else setImportOwner(null)
    } catch {
      setMessage('Couldn’t sign out. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="welcome study demo-account">
      <p className="eyebrow">NihonWorld / Account</p>
      <h1 ref={heading} tabIndex={-1}>{session ? 'Your account' : create ? 'Create an account' : 'Sign in'}</h1>
      {session === undefined ? <p role="status">Checking your session…</p> : session ? (
        <>
          <section className="demo-profile" aria-label="Account details">
            <span aria-hidden="true">✿</span>
            <div><strong>{session.user.email}</strong><p>Signed in</p></div>
          </section>
          <div className="actions">
            <button className="primary" disabled={busy} onClick={() => onStudy(session.user.id)}>Open account lessons</button>
            <button type="button" disabled={busy} aria-expanded={importOwner === session.user.id}
              onClick={() => setImportOwner(current => current === session.user.id ? null : session.user.id)}>
              {importOwner === session.user.id ? 'Hide import options' : 'Import guest progress…'}
            </button>
            <button type="button" disabled={busy} onClick={() => void signOut()}>Sign out</button>
          </div>
          {importOwner === session.user.id && <GuestLessonImport key={session.user.id} owner={session.user.id} />}
        </>
      ) : (
        <>
          <form className="guest-settings" onSubmit={event => void submit(event)}>
            <label>Email <input name="email" type="email" autoComplete="email" required /></label>
            <label>Password <input key={String(create)} name="password" type="password"
              autoComplete={create ? 'new-password' : 'current-password'} minLength={create ? 8 : undefined} required /></label>
            <button className="primary" disabled={busy}>{busy ? 'Please wait…' : create ? 'Create account' : 'Sign in'}</button>
          </form>
          <div className="actions">
            <button disabled={busy} onClick={() => { setCreate(!create); setMessage('') }}>
              {create ? 'Back to sign in' : 'Create an account'}
            </button>
          </div>
        </>
      )}
      <p role="status">{message}</p>
      <div className="actions"><button onClick={onGuest}>Back to guest learning</button></div>
    </main>
  )
}

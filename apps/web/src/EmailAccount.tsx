import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { GuestLessonImport } from './GuestLessonImport.tsx'
import { Avatar } from './AvatarPreview.tsx'
import type { Look } from './avatar.ts'

export function EmailAccount({ auth, user, profileName, look, initialCreate = false, accountNotice, onClose }: {
  look: Look
  auth: SupabaseClient['auth']
  user: User | null
  profileName: string
  initialCreate?: boolean
  accountNotice: string
  onClose: () => void
}) {
  const [create, setCreate] = useState(initialCreate)
  const [forgot, setForgot] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [showAccountNotice, setShowAccountNotice] = useState(true)
  const [importOwner, setImportOwner] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => { heading.current?.focus() }, [user?.id, create, forgot])

  async function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const email = String(new FormData(form).get('email')).trim()
    const redirectTo = new URL(import.meta.env.BASE_URL, window.location.origin).href
    setBusy(true)
    setMessage('')
    try {
      const { error } = await auth.resetPasswordForEmail(email, { redirectTo })
      if (error?.status === 429) setMessage('Too many reset requests. Wait before trying again.')
      else if (error && error.code !== 'email_address_not_authorized' && error.code !== 'user_not_found') {
        setMessage('Couldn’t request a reset link. Try again.')
      } else {
        form.reset()
        setMessage('If this address can receive a reset email, you’ll get a link. Open it in this browser.')
      }
    } catch {
      setMessage('Couldn’t reach the sign-in service. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const body = new FormData(form)
    const email = String(body.get('email')).trim()
    const password = String(body.get('password'))
    const displayName = String(body.get('displayName') ?? '').trim()
    setMessage('')
    setShowAccountNotice(false)
    if (create && !displayName) {
      setMessage('Enter a display name for your account.')
      return
    }
    setBusy(true)
    try {
      const { data, error } = create
        ? await auth.signUp({
          email, password,
          options: {
            emailRedirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).href,
            data: { display_name: displayName },
          },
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
    } catch {
      setMessage('Couldn’t sign out. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="welcome study demo-account email-account">
      <header className="account-sunset">
        <p className="eyebrow">NihonWorld / Account</p>
        <h1 ref={heading} tabIndex={-1}>{user ? 'Your account' : forgot ? 'Reset your password' : create ? 'Create an account' : 'Sign in'}</h1>
      </header>
      {user ? (
        <>
          <section className="account-identity" aria-label="Account details">
            <Avatar look={look} />
            <div><small>● Signed in</small><strong>{profileName}</strong><p>{user.email}</p></div>
          </section>
          <button className="primary account-return" disabled={busy} onClick={onClose}>Back to learning <span aria-hidden="true">→</span></button>
          <section className="account-import" aria-label="Guest progress">
            <strong>Guest progress on this browser</strong>
            <p>Preview what you can add. Your account name and avatar stay the same.</p>
            <button type="button" disabled={busy} aria-expanded={importOwner === user.id}
              onClick={() => setImportOwner(current => current === user.id ? null : user.id)}>
              {importOwner === user.id ? 'Hide import options' : 'Preview guest import'}
            </button>
            {importOwner === user.id && <GuestLessonImport key={user.id} owner={user.id} />}
          </section>
          <div className="account-exit">
            <span>End this browser session</span>
            <button type="button" disabled={busy} onClick={() => void signOut()}>{busy ? 'Signing out…' : 'Sign out'}</button>
          </div>
        </>
      ) : forgot ? (
        <>
          <form className="guest-settings" onSubmit={event => void requestReset(event)}>
            <label>Account email <input name="email" type="email" autoComplete="email" required /></label>
            <button className="primary" disabled={busy}>{busy ? 'Requesting…' : 'Send reset link'}</button>
          </form>
          <div className="actions">
            <button disabled={busy} onClick={() => { setForgot(false); setMessage('') }}>Back to sign in</button>
          </div>
        </>
      ) : (
        <>
          <form className="guest-settings" onSubmit={event => void submit(event)}>
            {create && <label>Display name <input name="displayName" autoComplete="nickname" maxLength={30} required /></label>}
            <label>Email <input name="email" type="email" autoComplete="email" required /></label>
            <label>Password <input key={String(create)} name="password" type="password"
              autoComplete={create ? 'new-password' : 'current-password'} minLength={create ? 8 : undefined} required /></label>
            {create && <small>Use at least 8 characters for your password.</small>}
            <button className="primary" disabled={busy}>{busy ? 'Please wait…' : create ? 'Create account' : 'Sign in'}</button>
          </form>
          <div className="actions">
            <button disabled={busy} onClick={() => { setCreate(!create); setMessage('') }}>
              {create ? 'Back to sign in' : 'Create an account'}
            </button>
            {!create && <button disabled={busy} onClick={() => {
              setForgot(true)
              setMessage('')
              setShowAccountNotice(false)
            }}>Forgot password?</button>}
          </div>
        </>
      )}
      <p role="status">{message || (showAccountNotice && accountNotice)}</p>
      {!user && <div className="actions"><button disabled={busy} onClick={onClose}>Continue as guest</button></div>}
    </main>
  )
}

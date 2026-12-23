import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { invalidAuthLink, recoveryPasswordError } from './authCallback.ts'

export function PasswordRecovery({ auth, owner, onClose }: {
  auth: SupabaseClient['auth']
  owner: string
  onClose: (message: string) => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const inFlight = useRef(false)
  const [busy, setBusy] = useState(false)
  const [updated, setUpdated] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { heading.current?.focus() }, [])

  async function leave(passwordWasUpdated: boolean) {
    const { data, error } = await auth.getSession()
    if (error) throw error
    if (data.session?.user.id === owner) {
      const { error: signOutError } = await auth.signOut({ scope: 'local' })
      if (signOutError) throw signOutError
    }
    onClose(passwordWasUpdated ? 'Password reset. Sign in with your new password.' : '')
  }

  async function backToSignIn() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      await leave(updated)
    } catch {
      setError('Couldn’t close this recovery session. Try again.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || updated) return
    const form = event.currentTarget
    const values = new FormData(form)
    const password = String(values.get('newPassword') ?? '')
    const confirmation = String(values.get('confirmPassword') ?? '')
    const validation = recoveryPasswordError(password, confirmation)
    setError(validation)
    if (validation) return

    inFlight.current = true
    setBusy(true)
    try {
      const { data: { user }, error: userError } = await auth.getUser()
      if (userError || user?.id !== owner) {
        setError(invalidAuthLink)
        return
      }
      const { error: updateError } = await auth.updateUser({ password })
      if (updateError) {
        if (updateError.code === 'same_password') setError('Choose a password you haven’t just used for this account.')
        else if (updateError.code === 'weak_password') setError('Choose a stronger, unique password.')
        else if (updateError.code === 'session_expired' || updateError.code === 'session_not_found') setError(invalidAuthLink)
        else setError('Couldn’t reset your password. Try again or request a new link.')
        return
      }
      form.reset()
      setUpdated(true)
      try {
        await leave(true)
      } catch {
        setError('Your password changed. Select Back to sign in to close this recovery session.')
      }
    } catch {
      setError('Couldn’t reach the sign-in service. Try again.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return <main className="welcome study demo-account">
    <p className="eyebrow">NihonWorld / Account</p>
    <h1 ref={heading} tabIndex={-1}>Set a new password</h1>
    {error && <p role="alert">{error}</p>}
    {!updated && <form className="guest-settings" onSubmit={event => void submit(event)}>
      <label>New password <input name="newPassword" required type="password" minLength={8} autoComplete="new-password" /></label>
      <label>Confirm new password <input name="confirmPassword" required type="password" minLength={8} autoComplete="new-password" /></label>
      <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
    </form>}
    <div className="actions"><button disabled={busy} onClick={() => void backToSignIn()}>Back to sign in</button></div>
  </main>
}

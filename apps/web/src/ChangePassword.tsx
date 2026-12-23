import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'

export function ChangePassword({ auth, onCancel }: {
  auth: SupabaseClient['auth']
  onCancel: () => void
}) {
  const currentField = useRef<HTMLInputElement>(null)
  const doneButton = useRef<HTMLButtonElement>(null)
  const inFlight = useRef(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState('')

  useEffect(() => { currentField.current?.focus() }, [])
  useEffect(() => {
    if (status === 'saved') doneButton.current?.focus()
  }, [status])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || status === 'saved') return
    const form = event.currentTarget
    const fields = new FormData(form)
    const currentPassword = String(fields.get('currentPassword') ?? '')
    const password = String(fields.get('newPassword') ?? '')
    const confirmation = String(fields.get('confirmPassword') ?? '')

    setError('')
    if (password !== confirmation) {
      setError('The new passwords don’t match.')
      form.querySelector<HTMLInputElement>('[name="confirmPassword"]')?.focus()
      return
    }
    if (password === currentPassword) {
      setError('Choose a different password.')
      form.querySelector<HTMLInputElement>('[name="newPassword"]')?.focus()
      return
    }
    if (new TextEncoder().encode(password).length > 72) {
      setError('Choose a password that fits within 72 bytes. Some characters use several bytes.')
      return
    }

    inFlight.current = true
    setStatus('saving')
    try {
      const { data: { user }, error: userError } = await auth.getUser()
      if (userError || !user?.email) {
        setError('Sign back in to your email account and try again.')
        setStatus('idle')
        return
      }
      // A project can allow updateUser without checking current_password.
      // Verify it and refresh the session for this same account first.
      const { data: verified, error: signInError } = await auth.signInWithPassword({
        email: user.email, password: currentPassword,
      })
      if (signInError || verified.user?.id !== user.id) {
        setError(signInError?.code === 'invalid_credentials'
          ? 'Your current password is incorrect. Try again.'
          : 'Couldn’t verify your current password. Try again.')
        if (currentField.current) currentField.current.value = ''
        setStatus('idle')
        return
      }
      const { error: updateError } = await auth.updateUser({ password, current_password: currentPassword })
      if (updateError) {
        const code = updateError.code
        if (code === 'invalid_credentials') {
          setError('Your current password is incorrect. Try again.')
          if (currentField.current) currentField.current.value = ''
        } else if (code === 'reauthentication_needed' || code === 'session_expired' || code === 'session_not_found') {
          setError('Sign out, sign back in, and try changing your password again.')
        } else if (code === 'weak_password') {
          setError('Choose a stronger, unique password.')
        } else if (code === 'same_password') {
          setError('Choose a different password.')
        } else if (code === 'over_request_rate_limit') {
          setError('Too many attempts. Wait a moment and try again.')
        } else {
          setError('Couldn’t change your password. Check your current password and try again.')
        }
        setStatus('idle')
        return
      }
      form.reset()
      setStatus('saved')
    } catch {
      setError('Couldn’t reach the sign-in service. Try again.')
      setStatus('idle')
    } finally {
      inFlight.current = false
    }
  }

  if (status === 'saved') return <div className="password-change">
    <p role="status">Password changed. Use your new password next time you sign in.</p>
    <button type="button" ref={doneButton} onClick={onCancel}>Done</button>
  </div>

  return <form className="password-change" aria-label="Change password" onSubmit={event => void submit(event)}>
    <fieldset disabled={status === 'saving'}>
      <label>Current password <input ref={currentField} name="currentPassword" required type="password" autoComplete="current-password" /></label>
      <label>New password <input name="newPassword" required type="password" minLength={8} autoComplete="new-password" aria-describedby="password-help" /></label>
      <label>Confirm new password <input name="confirmPassword" required type="password" minLength={8} autoComplete="new-password" /></label>
    </fieldset>
    <p id="password-help">Use at least 8 characters and a password you don’t use elsewhere.</p>
    {error && <p role="alert">{error}</p>}
    <div className="actions">
      <button className="primary" disabled={status === 'saving'}>{status === 'saving' ? 'Saving…' : 'Save new password'}</button>
      <button type="button" disabled={status === 'saving'} onClick={onCancel}>Cancel</button>
    </div>
  </form>
}

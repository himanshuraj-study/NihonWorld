import { useEffect, useRef, useState } from 'react'
import { closeDemoSession, openDemoSession } from './demoAccounts.ts'

export function DemoAccount({ handle, initialCreate = false, onSessionChange, onGuest }: {
  handle: string | null
  initialCreate?: boolean
  onSessionChange: (handle: string | null) => void
  onGuest: () => void
}) {
  const [create, setCreate] = useState(initialCreate)
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [handle, create])

  function signIn(value: string, shouldCreate: boolean) {
    setError('')
    try {
      onSessionChange(openDemoSession(value, shouldCreate))
      setNickname('')
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Try again.')
    }
  }

  return (
    <main className="welcome study demo-account">
      <p className="eyebrow">NihonWorld / Demo accounts</p>
      <h1 ref={heading} tabIndex={-1}>{handle ? 'Your profile' : create ? 'Create a demo profile' : 'Sign in'}</h1>
      {handle ? (
        <>
          <section className="demo-profile" aria-label="Demo profile">
            <span aria-hidden="true">✿</span>
            <div><strong>@{handle}</strong><p>Local demo profile</p></div>
          </section>
          <p>Learning progress is available in guest mode.</p>
          <div className="actions">
            <button className="primary" onClick={onGuest}>Back to guest learning</button>
            <button onClick={() => {
              try {
                closeDemoSession()
                onSessionChange(null)
                setCreate(false)
                setError('')
              } catch {
                setError('Couldn’t sign out. Check your browser storage settings and try again.')
              }
            }}>Sign out</button>
          </div>
        </>
      ) : (
        <>
          <p>Try the account flow with a made-up nickname. Profiles live in this browser and use no email or password.</p>
          <form className="guest-settings" onSubmit={event => {
            event.preventDefault()
            signIn(nickname, create)
          }}>
            <label>Demo nickname <input value={nickname} onChange={event => {
              setNickname(event.target.value)
              setError('')
            }} placeholder={create ? 'e.g. fuji-learner' : 'e.g. sakura'} autoComplete="off"
              spellCheck={false} autoCapitalize="none" required maxLength={20}
              aria-invalid={error ? true : undefined} aria-describedby="demo-account-message" /></label>
            <button className="primary">{create ? 'Create profile' : 'Sign in'}</button>
          </form>
          <div className="actions">
            {!create && <button onClick={() => signIn('sakura', false)}>Try Sakura demo</button>}
            <button onClick={() => { setCreate(value => !value); setError(''); setNickname('') }}>
              {create ? 'Back to sign in' : 'Create a demo profile'}
            </button>
            <button onClick={onGuest}>Continue as guest</button>
          </div>
        </>
      )}
      <p id="demo-account-message" role="status">{error}</p>
    </main>
  )
}

import { useEffect, useState } from 'react'
import Icon, { Brand } from '../components/Icon'
import { Button } from '../components/ui'

import useStored from '../hooks/useStored'

export default function SignIn({ locked, onLogin }) {
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [showRecovery, setShowRecovery] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [blockedUntil, setBlockedUntil] = useStored('spin-login-cooldown', 0)
  const [now, setNow] = useState(Date.now)
  const seconds = Math.max(0, Math.ceil((blockedUntil - now) / 1000))
  const blocked = seconds > 0
  const timer = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')

  useEffect(() => {
    if (!blocked) return
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [blocked])

  async function submit(event) {
    event.preventDefault()
    if (submitting || Date.now() < blockedUntil) return
    setSubmitting(true)
    setError('')
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
        cache: 'no-store',
      })
      const result = await response.json()
      if (response.status === 429 && Number.isFinite(result.retryAfter)) {
        const current = Date.now()
        setNow(current)
        setBlockedUntil(current + result.retryAfter * 1000)
        setPassword('')
      } else if (response.status === 401 && Number.isInteger(result.remaining)) {
        setError(result.error + ' ' + result.remaining + (result.remaining === 1 ? ' attempt left.' : ' attempts left.'))
      } else if (response.ok && result.signedIn === true) {
        setBlockedUntil(0)
        onLogin()
      } else {
        const details = Array.isArray(result.setupIssues) ? result.setupIssues.join(' ') : ''
        setError([result.error || 'Unable to sign in.', details].filter(Boolean).join(' '))
      }
    } catch {
      setError('Cannot reach the sign-in service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-wrap view-enter">
      <section className="card auth">
        <Brand />
        <h1>{locked ? 'Screen locked' : 'Sign in'}</h1>
        <p>{locked ? 'Enter your password to unlock.' : 'Enter your password to open the dashboard.'}</p>
        <form onSubmit={submit}>
          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input
              id="password"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              maxLength={128}
              required
              disabled={blocked || submitting}
              value={password}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'password-error' : undefined}
              onChange={(event) => { setPassword(event.target.value); setError('') }}
            />
            <button
              className="icon-button password-toggle"
              type="button"
              aria-controls="password"
              aria-label={visible ? 'Hide password' : 'Show password'}
              title={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible(!visible)}
            >
              <Icon name={visible ? 'eye-off' : 'eye'} />
            </button>
          </div>
          {error && <p id="password-error" role="alert" className="error">{error}</p>}
          {blocked && <p className="error" role="status">Too many attempts. Try again in <time>{timer}</time>.</p>}
          <button
            className="text-button forgot-password"
            type="button"
            aria-expanded={showRecovery}
            aria-controls="password-recovery"
            onClick={() => setShowRecovery(!showRecovery)}
          >
            Forgot password?
          </button>
          <p id="password-recovery" className="auth-hint" hidden={!showRecovery}>Password reset is coming soon.</p>
          <Button variant="primary" type="submit" disabled={blocked || submitting}>
            {submitting ? 'Checking password…' : locked ? 'Unlock' : 'Open dashboard'}
          </Button>
        </form>
      </section>
    </main>
  )
}

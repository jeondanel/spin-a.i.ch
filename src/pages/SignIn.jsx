import { useState } from 'react'
import Icon, { Brand } from '../components/Icon'
import { Button } from '../components/ui'

const demoPassword = 'spin-demo'

export default function SignIn({ locked, onLogin }) {
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [showRecovery, setShowRecovery] = useState(false)
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    if (password !== demoPassword) {
      setError('Incorrect password. Try again.')
      return
    }
    onLogin()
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
              required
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
          <Button variant="primary" type="submit">{locked ? 'Unlock' : 'Open dashboard'}</Button>
        </form>
      </section>
    </main>
  )
}

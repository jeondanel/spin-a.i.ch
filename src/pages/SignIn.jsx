import { useState } from 'react'
import Icon, { Brand } from '../components/Icon'
import { Badge, Button } from '../components/ui'

const roles = [
  { name: 'Farmer', icon: 'leaf', description: 'Live sensors and daily crop monitoring', password: 'farmer-demo' },
  { name: 'Staff / Admin', icon: 'shield', description: 'Full system, batch history, and logs', password: 'staff-demo' },
]

export default function SignIn({ onLogin }) {
  const [role, setRole] = useState(null)
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [showRecovery, setShowRecovery] = useState(false)
  const [error, setError] = useState('')

  function chooseRole(nextRole) {
    setRole(nextRole)
    setPassword('')
    setVisible(false)
    setShowRecovery(false)
    setError('')
  }

  function submit(event) {
    event.preventDefault()
    if (password !== role.password) {
      setError('Incorrect password. Try again.')
      return
    }
    onLogin(role.name)
  }

  return (
    <main className="auth-wrap view-enter">
      <section className="card auth">
        <Brand />
        <h1>{role ? 'Enter your password' : 'Choose your role'}</h1>
        <p>{role ? 'Sign in to open your dashboard.' : 'Select how you use SPIN-A.I.CH.'}</p>
        {role ? (
          <form className="view-enter" onSubmit={submit}>
            <div className="auth-role">
              <Badge>{role.name}</Badge>
              <button className="text-button" type="button" onClick={() => chooseRole(null)}>Change role</button>
            </div>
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
            <Button variant="primary" type="submit">Open dashboard</Button>
          </form>
        ) : (
          <div className="role-list view-enter">
            {roles.map((option) => (
              <button key={option.name} onClick={() => chooseRole(option)}>
                <span className="icon-tile green"><Icon name={option.icon} /></span>
                <span><strong>{option.name}</strong><small>{option.description}</small></span>
                <Icon name="chevron" size={17} />
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

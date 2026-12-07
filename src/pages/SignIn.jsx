import { useState } from 'react'
import Icon, { Brand } from '../components/Icon'
import { Badge, Button } from '../components/ui'

export default function SignIn({ onLogin, onCancel }) {
  const [selection, setSelection] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const select = (role) => { setSelection(role); setPassword(''); setError('') }
  return <main className="auth-wrap"><section className="card auth"><Brand /><h1>{selection ? 'Welcome back' : 'Choose your role'}</h1><p>{selection ? 'Enter your role password to open the dashboard.' : 'Select how you use SPIN-A.I.CH.'}</p>
    {selection ? <form onSubmit={(event) => {
      event.preventDefault()
      if (password !== (selection === 'Farmer' ? 'farmer-demo' : 'staff-demo')) { setError('Enter the demo password for this role.'); return }
      onLogin(selection)
    }}><div className="auth-role"><Badge>{selection}</Badge><button className="text-button" type="button" onClick={() => select('')}>Change role</button></div><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => { setPassword(event.target.value); setError('') }} /><p className="auth-hint">Demo password <code>{selection === 'Farmer' ? 'farmer-demo' : 'staff-demo'}</code></p>{error && <p role="alert" className="error">{error}</p>}<Button variant="primary" type="submit">Open dashboard</Button></form> : <div className="role-list">{[['Farmer', 'leaf', 'Live sensors and daily crop monitoring'], ['Staff / Admin', 'shield', 'Full system, batch history, and logs']].map(([role, icon, description]) => <button key={role} onClick={() => select(role)}><span className="icon-tile green"><Icon name={icon} /></span><span><strong>{role}</strong><small>{description}</small></span><Icon name="chevron" size={17} /></button>)}</div>}
    <button className="text-button" onClick={onCancel}>{selection ? 'Back to dashboard preview' : 'Explore dashboard preview'}</button>
  </section></main>
}

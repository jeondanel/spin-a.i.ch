import { useState, useEffect, useRef } from 'react'
import Icon, { Brand } from '../components/Icon'
import { Button } from '../components/ui'
import { dateTime } from '../lib/formatDate'
import NotificationTest from './NotificationTest'
import { followAppLink } from './routes'

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  return <div className="clock"><strong>{now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</strong><span>{now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' })}</span></div>
}

export default function Header({ signedIn, page, routes, navigate, alerts, panel, setPanel, read, setRead, lock }) {
  const menu = useRef(null)
  const menuButton = useRef(null)
  const menuOpen = panel === 'navigation'

  useEffect(() => {
    if (!menuOpen) return
    if (window.matchMedia('(max-width: 640px)').matches) menu.current?.querySelector('a')?.focus()

    function dismissOutside(event) {
      if (menu.current?.contains(event.target) || menuButton.current?.contains(event.target)) return
      setPanel((current) => current === 'navigation' ? '' : current)
    }

    function dismissWithEscape(event) {
      if (event.key !== 'Escape') return
      setPanel('')
      menuButton.current?.focus()
    }

    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissWithEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissWithEscape)
    }
  }, [menuOpen, setPanel])

  return <header className="topbar"><div className="top-inner">
      <button className="brand-button" aria-label="SPIN-A.I.CH dashboard" onClick={() => signedIn && navigate('/dashboard')}><Brand /></button>
      {signedIn && (
        <nav ref={menu} id="main-navigation" aria-label="Main navigation" className={menuOpen ? 'main-nav is-open' : 'main-nav'}>
          {routes.map(([name, icon, href]) => (
            <a key={name} href={href} className={page === name ? 'selected' : ''} aria-current={page === name ? 'page' : undefined} onClick={(event) => followAppLink(event, navigate)}>
              <Icon name={icon} size={19} />{name}
            </a>
          ))}
          {menuOpen && <div className="menu-clock"><Clock /></div>}
        </nav>
      )}
      <div className="top-actions">
        {signedIn && <div className="popover-anchor"><button className="icon-button notification" aria-label="Notifications" aria-expanded={panel === 'alerts'} onClick={() => { setPanel(panel === 'alerts' ? '' : 'alerts'); setRead(true) }}><Icon name="bell" size={20} />{!read && alerts.length > 0 && <span className="unread">{alerts.length}</span>}</button>
          {panel === 'alerts' && <aside className="card popover notification-panel"><div className="inline spread"><h3>Notifications</h3><button className="icon-button" aria-label="Close notifications" onClick={() => setPanel('')}><Icon name="close" size={16} /></button></div>{alerts.map((alert) => <div className="alert" key={alert.id}><span className="icon-tile orange"><Icon name="temperature" size={17} /></span><div><strong>{alert.title}</strong><p>{alert.description}</p><small>{dateTime(alert.date)}</small></div></div>)}<NotificationTest /></aside>}</div>}
        <div className={signedIn ? 'toolbar-clock signed-in' : 'toolbar-clock'}><Clock /></div>
        {signedIn && <div className="popover-anchor"><button className="profile icon-button" aria-label="Account" aria-expanded={panel === 'account'} onClick={() => setPanel(panel === 'account' ? '' : 'account')}><Icon name="user" size={17} /></button>{panel === 'account' && <aside className="card popover account"><strong>Account</strong><Button icon="lock" onClick={lock}>Lock</Button></aside>}</div>}
        {signedIn && (
          <button ref={menuButton} type="button" className="icon-button navigation-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-controls="main-navigation" aria-expanded={menuOpen}
            onClick={() => setPanel(menuOpen ? '' : 'navigation')}>
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
          </button>
        )}
      </div>
    </div></header>
}

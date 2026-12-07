import { useState } from 'react'
import { Button } from '../components/ui'

export default function NotificationTest() {
  const [status, setStatus] = useState('')
  const [testing, setTesting] = useState(false)

  async function sendTest() {
    if (!window.isSecureContext || !('Notification' in window) || !('serviceWorker' in navigator)) {
      setStatus('Notifications need a supported browser and HTTPS. On iPhone, open the app from the Home Screen.')
      return
    }

    setTesting(true)
    setStatus('')
    try {
      const permission = Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission

      if (permission !== 'granted') {
        setStatus(permission === 'denied'
          ? 'Notifications are blocked. Allow them in your browser or phone settings, then try again.'
          : 'Notification permission was not granted.')
        return
      }

      const registration = await navigator.serviceWorker.getRegistration()
      if (!registration?.active) {
        setStatus('Notifications need the installed or deployed build. If you just opened it, reload and try again.')
        return
      }

      await registration.showNotification('SPIN-A.I.CH test', {
        body: 'Your device can receive SPIN-A.I.CH notifications.',
        icon: '/app-192.png',
        tag: 'spin-notification-test',
      })
      setStatus('Test sent. Check your notification center.')
    } catch {
      setStatus('This device could not display the test notification.')
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="notification-test">
      <Button icon="phone" onClick={sendTest} disabled={testing}>{testing ? 'Sending test…' : 'Send test notification'}</Button>
      <p role="status">{status}</p>
    </div>
  )
}

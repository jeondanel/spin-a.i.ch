import { useEffect, useState } from 'react'
import useStored from './useStored'

export default function useSession() {
  const [signedIn, setSignedIn] = useState(null)
  const [locked, setLocked] = useStored('spin-screen-locked', false)
  const [lockError, setLockError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/auth', { cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to check session')
        const data = await response.json()
        setSignedIn(data.signedIn === true)
      })
      .catch(() => { if (!controller.signal.aborted) setSignedIn(false) })
    return () => controller.abort()
  }, [])

  function openSession() {
    setLocked(false)
    setSignedIn(true)
  }

  async function lock() {
    setLockError('')
    try {
      const response = await fetch('/api/auth', { method: 'DELETE', cache: 'no-store' })
      if (!response.ok) throw new Error('Unable to lock')
      setLocked(true)
      setSignedIn(false)
      return true
    } catch {
      setLockError('Could not lock the dashboard. Check your connection and try again.')
      return false
    }
  }

  return { signedIn, locked, lockError, openSession, lock }
}

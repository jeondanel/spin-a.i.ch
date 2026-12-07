import { useEffect, useState } from 'react'

export default function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null)
  const [installed, setInstalled] = useState(() => matchMedia('(display-mode: standalone)').matches)

  useEffect(() => {
    function capture(event) {
      event.preventDefault()
      setPromptEvent(event)
    }

    function complete() {
      setInstalled(true)
      setPromptEvent(null)
    }

    window.addEventListener('beforeinstallprompt', capture)
    window.addEventListener('appinstalled', complete)
    return () => {
      window.removeEventListener('beforeinstallprompt', capture)
      window.removeEventListener('appinstalled', complete)
    }
  }, [])

  async function requestInstall(onUnavailable) {
    if (!promptEvent) {
      onUnavailable()
      return
    }
    const result = await promptEvent.prompt()
    if (result.outcome === 'accepted') setInstalled(true)
    setPromptEvent(null)
  }

  return { installed, requestInstall }
}

import { useEffect, useState } from 'react'

const refreshMs = 10 * 60 * 1000

export default function useWeather(enabled) {
  const [state, setState] = useState({ conditions: null, status: 'Checking live weather' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()

    async function refresh() {
      try {
        const response = await fetch('/api/weather', { signal: controller.signal })
        if (!response.headers.get('content-type')?.includes('application/json')) {
          setState((previous) => ({ ...previous, status: 'Weather endpoint is unavailable on this host', retry: true }))
          return
        }
        const data = await response.json()
        if (!response.ok) {
          setState((previous) => ({ ...previous, status: data.error || 'Live weather unavailable', retry: true }))
          return
        }
        if (!Number.isFinite(data.temperature) || !Number.isFinite(data.humidity)) throw new Error('Invalid weather data')
        setState({ conditions: data, status: data.stale ? 'Last available conditions' : 'Live conditions', retry: data.stale })
      } catch {
        if (!controller.signal.aborted) setState((previous) => ({ ...previous, status: 'Live weather unavailable', retry: true }))
      }
    }

    refresh()
    const timer = setInterval(refresh, refreshMs)
    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [attempt, enabled])

  function retryWeather() {
    setState((previous) => ({ ...previous, status: 'Checking live weather', retry: false }))
    setAttempt((previous) => previous + 1)
  }

  return { ...state, retryWeather }
}

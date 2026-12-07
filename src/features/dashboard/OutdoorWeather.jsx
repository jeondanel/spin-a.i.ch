import { useEffect, useState } from 'react'
import Metric from './Metric'
import { weather as sampleWeather } from './sensorData'

const refreshMs = 10 * 60 * 1000

export default function OutdoorWeather() {
  const [state, setState] = useState({ conditions: null, status: 'Checking live weather' })

  useEffect(() => {
    const controller = new AbortController()

    async function refresh() {
      try {
        const response = await fetch('/api/weather', { cache: 'no-store', signal: controller.signal })
        const data = await response.json()
        if (!response.ok) {
          setState((previous) => ({ ...previous, status: data.error || 'Live weather unavailable' }))
          return
        }
        if (!Number.isFinite(data.temperature) || !Number.isFinite(data.humidity)) throw new Error('Invalid weather data')

        setState({ conditions: data, status: data.stale ? 'Last available conditions' : 'Live conditions' })
      } catch {
        if (!controller.signal.aborted) setState((previous) => ({ ...previous, status: 'Live weather unavailable' }))
      }
    }

    refresh()
    const timer = setInterval(refresh, refreshMs)
    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [])

  const { conditions, status } = state
  const metrics = conditions ? [
    ['sun', 'Temperature', conditions.temperature.toFixed(1), '°C', conditions.condition, '', 'orange'],
    ['droplet', 'Humidity', String(conditions.humidity), '%', 'Outdoor relative humidity', '', 'lime'],
    ['rain', 'Precipitation', conditions.precipitation.toFixed(1), 'mm/h', [
      conditions.precipitationChance !== null ? '24h peak precip. chance ' + conditions.precipitationChance + '%' : 'Forecast unavailable',
      conditions.windSpeed !== null ? 'Wind ' + conditions.windSpeed.toFixed(1) + ' m/s' : '',
    ].filter(Boolean).join(' · '), '', 'teal'],
  ] : sampleWeather

  return (
    <section>
      <div className="section-heading">
        <h2>Outdoor Weather</h2>
        <span className="section-meta" aria-live="polite">
          {conditions ? [conditions.location, status].filter(Boolean).join(' · ') : 'Sample conditions · ' + status}
        </span>
      </div>
      <div className="weather-grid">{metrics.map((metric) => <Metric key={metric[1]} data={metric} />)}</div>
    </section>
  )
}

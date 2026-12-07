import { Empty } from '../../components/ui'
import Metric from './Metric'

export default function OutdoorWeather({ conditions, status, retry, retryWeather }) {
  const metrics = conditions && [
    ['sun', 'Temperature', conditions.temperature.toFixed(1), '°C', conditions.condition, '', 'orange'],
    ['droplet', 'Humidity', String(conditions.humidity), '%', 'Outdoor relative humidity', '', 'lime'],
    ['rain', 'Precipitation', conditions.precipitation.toFixed(1), 'mm/h', [
      conditions.precipitationChance !== null ? '24h peak precip. chance ' + conditions.precipitationChance + '%' : 'Forecast unavailable',
      conditions.windSpeed !== null ? 'Wind ' + conditions.windSpeed.toFixed(1) + ' m/s' : '',
    ].filter(Boolean).join(' · '), '', 'teal'],
  ]

  return (
    <section>
      <div className="section-heading weather-heading">
        <h2>Outdoor Weather</h2>
        <div className="weather-status">
          {conditions && <span className="section-meta" aria-live="polite">{[conditions.location, status].filter(Boolean).join(' · ')}</span>}
          {retry && <button type="button" className="text-button" onClick={retryWeather}>Retry weather</button>}
        </div>
      </div>
      {metrics ? (
        <div className="weather-grid">{metrics.map((metric) => <Metric key={metric[1]} data={metric} />)}</div>
      ) : (
        <Empty icon="rain"><span role="status">{status}</span></Empty>
      )}
    </section>
  )
}

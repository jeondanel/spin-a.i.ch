import { useState } from 'react'
import { Empty, Pills } from '../../components/ui'
import { trendGroups } from './sensorData'

const times = ['10 AM', '1 PM', '4 PM', '7 PM', '10 PM', '1 AM', '4 AM', '7 AM', '10 AM']
const formatValue = (value, unit) => value + (unit === '°C' ? ' ' : '') + unit
const color = (series) => 'var(--trend-' + series.color + ')'

export default function Trends({ tab, setTab, title = 'Monitoring History & Trends', sample, metric }) {
  const [range, setRange] = useState('24 hours')
  const [point, setPoint] = useState(null)
  const series = metric ? [metric] : trendGroups[tab]
  const start = range === '12 hours' ? 4 : 0
  const labels = times.slice(start)
  const axes = [...new Set(series.map(({ unit }) => unit))].map((unit) => {
    const matching = series.filter((item) => item.unit === unit)
    return { unit, min: Math.min(...matching.map((item) => item.min)), max: Math.max(...matching.map((item) => item.max)) }
  })
  const x = (index) => 62 + index * 876 / (labels.length - 1)
  const y = (value, unit) => {
    const { min, max } = axes.find((axis) => axis.unit === unit)
    return 207 - 177 * (value - min) / (max - min)
  }
  const pointLabel = (index) => series.map(({ label, unit, values }) => label + ' ' + formatValue(values[index + start], unit)).join(' · ')

  return (
    <section className="card trends">
      <div className="chart-header">
        <div>
          <h2>{title}</h2>
          <p>{metric ? metric.label + ' over time' : 'Temperature, humidity, and water conditions over time'}</p>
        </div>
        <select aria-label="Chart time range" value={range} onChange={(event) => { setPoint(null); setRange(event.target.value) }}>
          <option>24 hours</option>
          <option>12 hours</option>
        </select>
      </div>
      <div className="chart-controls">
        {!metric && <Pills items={Object.keys(trendGroups)} value={tab} onChange={(group) => { setPoint(null); setTab(group) }} />}
        <div className="legend">
          {series.map((item) => (
            <span key={item.label}>
              <svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true">
                <line x1="1" x2="19" y1="5" y2="5" stroke={color(item)} strokeWidth="3" strokeDasharray={item.dash} />
              </svg>
              {item.label}
            </span>
          ))}
        </div>
      </div>
      {sample ? (
        <div className="chart">
          <svg viewBox="0 0 1000 240" role="group" aria-label={metric ? metric.label + ' chart' : tab + ' sensor trends'} onPointerLeave={() => setPoint(null)}>
            {[0, 1, 2, 3, 4].map((step) => {
              const row = 30 + step * 177 / 4
              return (
                <g key={step}>
                  <line x1="62" x2="938" y1={row} y2={row} className="chart-grid" />
                  {axes.map(({ unit, min, max }, index) => (
                    <text key={unit} x={index === 0 ? 51 : 949} y={row + 4} textAnchor={index === 0 ? 'end' : 'start'}>
                      {formatValue(max - step * (max - min) / 4, unit)}
                    </text>
                  ))}
                </g>
              )
            })}
            {series.map((item) => (
              <polyline key={item.label} className="chart-line" stroke={color(item)} strokeDasharray={item.dash}
                points={item.values.slice(start).map((value, index) => x(index) + ',' + y(value, item.unit)).join(' ')} />
            ))}
            {labels.map((label, index) => <text key={index} x={x(index)} y="230" textAnchor="middle">{label}</text>)}
            {point !== null && (
              <g>
                <line className="guide" x1={x(point)} x2={x(point)} y1="30" y2="207" />
                {series.map((item) => <circle key={item.label} fill={color(item)} cx={x(point)} cy={y(item.values[point + start], item.unit)} r="5" />)}
              </g>
            )}
            {labels.map((label, index) => {
              const width = 876 / (labels.length - 1)
              return <rect key={index} x={x(index) - width / 2} width={width} y="28" height="181" fill="transparent"
                tabIndex="0" aria-label={label + ' · ' + pointLabel(index)}
                onPointerEnter={() => setPoint(index)} onFocus={() => setPoint(index)} onBlur={() => setPoint(null)} />
            })}
          </svg>
          {point !== null && (
            <div className="chart-tooltip" style={{ left: Math.min(70, Math.max(2, x(point) / 10)) + '%' }}>
              <strong>{labels[point]}</strong>
              {series.map(({ label, unit, values }) => <span key={label}>{label} · {formatValue(values[point + start], unit)}</span>)}
            </div>
          )}
        </div>
      ) : <Empty icon="activity">No sensor readings for this batch yet.</Empty>}
    </section>
  )
}

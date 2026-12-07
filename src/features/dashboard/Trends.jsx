import { useState } from 'react'
import { Badge, Empty, Pills } from '../../components/ui'
import { trendGroups, trendSeries } from './sensorData'

const formatValue = (value, unit) => value + (unit === '°C' ? ' ' : '') + unit
const color = (series) => 'var(--trend-' + series.color + ')'

export default function Trends({ tab, setTab, title = 'Monitoring History & Trends', readings = [], sensor, sample = false }) {
  const [point, setPoint] = useState(null)
  const [range, setRange] = useState(24)
  const ids = sensor ? [sensor] : trendGroups[tab]
  const matching = readings
    .filter((item) => Number.isFinite(Date.parse(item.date)) && ids.some((id) => Number.isFinite(item.values?.[id])))
    .toSorted((a, b) => Date.parse(a.date) - Date.parse(b.date))
  const end = matching.length ? Date.parse(matching.at(-1).date) : 0
  const data = sensor ? matching : matching.filter((item) => Date.parse(item.date) >= end - range * 3600000)
  const series = ids.map((id) => ({
    id,
    ...trendSeries[id],
    values: data.map((item) => item.values?.[id]),
  })).filter((item) => item.values.some(Number.isFinite))
  const axes = [...new Set(series.map(({ unit }) => unit))].map((unit) => {
    const values = series.filter((item) => item.unit === unit).flatMap((item) => item.values).filter(Number.isFinite)
    let min = Infinity
    let max = -Infinity
    for (const value of values) {
      min = Math.min(min, value)
      max = Math.max(max, value)
    }
    return { unit, min: min === max ? min - 1 : min, max: min === max ? max + 1 : max }
  })
  const first = data.length ? Date.parse(data[0].date) : 0
  const span = data.length ? Date.parse(data.at(-1).date) - first : 0
  const chartWidth = sensor ? 600 : 1000
  const leftEdge = 62
  const rightEdge = chartWidth - 62
  const x = (i) => span
    ? leftEdge + (rightEdge - leftEdge) * (Date.parse(data[i].date) - first) / span
    : chartWidth / 2
  const y = (value, unit) => {
    const { min, max } = axes.find((axis) => axis.unit === unit)
    return 207 - 177 * (value - min) / (max - min)
  }
  const showPoint = point !== null && point < data.length
  const marker = showPoint ? point : data.length === 1 ? 0 : null
  const pointLabel = (index) => sensor ? data[index].label : new Date(data[index].date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

  return (
    <section className="card trends">
      <div className="chart-header">
        <h2>{title}</h2>
        {!sensor && data.length > 0 && (
          <div className="inline">
            {sample && <Badge tone="neutral">Sample readings</Badge>}
            <select aria-label="Chart time range" value={range} onChange={(event) => { setPoint(null); setRange(Number(event.target.value)) }}>
              <option value="24">24 hours</option>
              <option value="12">12 hours</option>
            </select>
          </div>
        )}
      </div>
      {!sensor && <div className="chart-controls"><Pills items={Object.keys(trendGroups)} value={tab} onChange={(group) => { setPoint(null); setTab(group) }} /></div>}
      {!data.length ? <Empty icon="activity">{tab === 'Weather' ? 'No weather history yet.' : 'No sensor readings yet.'}</Empty> : (
        <>
          <div className="chart-controls legend">
            {series.map((item) => (
              <span key={item.id}>
                <svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true">
                  <line x1="1" x2="19" y1="5" y2="5" stroke={color(item)} strokeWidth="3" strokeDasharray={item.dash} />
                </svg>
                {item.label}
              </span>
            ))}
          </div>
          <div className={sensor ? 'chart daily-chart' : 'chart'}>
            <svg viewBox={'0 0 ' + chartWidth + ' 240'} role="group" aria-label={title} onPointerLeave={() => setPoint(null)}>
              {[0, 1, 2, 3, 4].map((step) => {
                const row = 30 + step * 177 / 4
                return <g key={step}>
                  <line x1={leftEdge} x2={rightEdge} y1={row} y2={row} className="chart-grid" />
                  {axes.map(({ unit, min, max }, index) => (
                    <text key={unit} x={index === 0 ? leftEdge - 11 : rightEdge + 11} y={row + 4} textAnchor={index === 0 ? 'end' : 'start'}>
                      {formatValue(Number((max - step * (max - min) / 4).toFixed(1)), unit)}
                    </text>
                  ))}
                </g>
              })}
              {series.map((item) => (
                <polyline key={item.id} className="chart-line" stroke={color(item)} strokeDasharray={item.dash}
                  points={item.values.map((value, i) => Number.isFinite(value) ? x(i) + ',' + y(value, item.unit) : '').filter(Boolean).join(' ')} />
              ))}
              {data.map((reading, i) => sensor || i === 0 || i === data.length - 1 || (data.length <= 7 && i % 2 === 0)
                ? <text key={reading.date + i} x={x(i)} y="230"
                  textAnchor={sensor && data.length > 1 ? (i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle') : 'middle'}>{pointLabel(i)}</text> : null)}
              {data.map((reading, i) => {
                const left = i === 0 ? leftEdge : (x(i - 1) + x(i)) / 2
                const right = i === data.length - 1 ? rightEdge : (x(i) + x(i + 1)) / 2
                return <rect key={reading.date + i} x={left} width={right - left} y="28" height="181" fill="transparent"
                  tabIndex="0" aria-label={pointLabel(i) + ' · ' + series.filter((item) => Number.isFinite(item.values[i])).map((item) => item.label + ' ' + formatValue(item.values[i], item.unit)).join(' · ')}
                  onPointerEnter={() => setPoint(i)} onFocus={() => setPoint(i)} onBlur={() => setPoint(null)} />
              })}
              {marker !== null && (
                <g pointerEvents="none">
                  {showPoint && <line className="guide" x1={x(marker)} x2={x(marker)} y1="30" y2="207" />}
                  {series.filter((item) => Number.isFinite(item.values[marker])).map((item) => (
                    <circle key={item.id} fill={color(item)} cx={x(marker)} cy={y(item.values[marker], item.unit)} r="5" />
                  ))}
                </g>
              )}
            </svg>
            {showPoint && (
              <div className="chart-tooltip" style={{ left: Math.min(70, Math.max(2, x(point) * 100 / chartWidth)) + '%' }}>
                <strong>{pointLabel(point)}</strong>
                {series.filter((item) => Number.isFinite(item.values[point])).map((item) => <span key={item.id}>{item.label} · {formatValue(item.values[point], item.unit)}</span>)}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}

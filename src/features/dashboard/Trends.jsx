import { useState } from 'react'
import { Empty, Pills } from '../../components/ui'
import { trendData } from './sensorData'

export default function Trends({ tab, setTab, title = 'Monitoring History & Trends', sample, chartRef }) {
  const [range, setRange] = useState('24 hours')
  const [point, setPoint] = useState(null)
  const series = trendData[tab]
  const chartPoints = series.map(({ values }) => range === '12 hours' ? values.slice(4) : values)
  const count = chartPoints[0].length
  const x = (index) => 55 + index * 890 / (count - 1)
  const y = (value, { min, max }) => 155 - 133 * (value - min) / (max - min)
  const labels = range === '12 hours' ? ['10 PM', '1 AM', '4 AM', '7 AM', '10 AM'] : ['10 AM', '1 PM', '4 PM', '7 PM', '10 PM', '1 AM', '4 AM', '7 AM', '10 AM']
  const selectTab = (value) => { setPoint(null); setTab(value) }

  return <section ref={chartRef} className="card trends">
    <div className="chart-header"><div><h2>{title}</h2><p>Temperature, humidity, and water conditions over time</p></div><select aria-label="Chart time range" value={range} onChange={(event) => { setPoint(null); setRange(event.target.value) }}><option>24 hours</option><option>12 hours</option></select></div>
    <div className="chart-controls"><Pills items={Object.keys(trendData)} value={tab} onChange={selectTab} /><div className="legend">{series.map(({ label }, index) => <span key={label}><i className={'series-' + index} />{label}</span>)}</div></div>
    {sample ? <div className="chart">
      <svg viewBox="0 0 1000 186" role="img" aria-label={tab + ' sensor trends with temperature on the left axis and percentage on the right'} onPointerLeave={() => setPoint(null)}>
        <defs><linearGradient id="chart-fill" x2="0" y2="1"><stop stopColor="#78a747" stopOpacity=".22" /><stop offset="1" stopColor="#78a747" stopOpacity="0" /></linearGradient></defs>
        {[0, 1, 2, 3, 4].map((step) => {
          const row = 22 + step * 133 / 4
          return <g key={step}><line x1="55" x2="945" y1={row} y2={row} className="chart-grid" /><text x="42" y={row + 4} textAnchor="end">{series[0].max - step * (series[0].max - series[0].min) / 4}°</text><text x="958" y={row + 4}>{series[1].max - step * (series[1].max - series[1].min) / 4}%</text></g>
        })}
        <polygon points={`55,155 ${chartPoints[0].map((value, index) => `${x(index)},${y(value, series[0])}`).join(' ')} 945,155`} fill="url(#chart-fill)" />
        {series.map(({ label }, index) => <polyline key={label} className={'line-' + index} points={chartPoints[index].map((value, i) => `${x(i)},${y(value, series[index])}`).join(' ')} />)}
        {labels.map((label, index) => <text key={label + index} x={x(index)} y="179" textAnchor="middle">{label}</text>)}
        {point !== null && point < count && <g><line className="guide" x1={x(point)} x2={x(point)} y1="22" y2="155" />{series.map(({ label }, index) => <circle key={label} className={'series-' + index} cx={x(point)} cy={y(chartPoints[index][point], series[index])} r="5" />)}</g>}
        {labels.map((label, index) => <rect key={label + index} x={x(index) - 36} width="72" y="20" height="136" fill="transparent" tabIndex="0" aria-label={label + ' · ' + series.map((item, i) => item.label + ' ' + chartPoints[i][index] + item.unit).join(' · ')} onPointerEnter={() => setPoint(index)} onFocus={() => setPoint(index)} onBlur={() => setPoint(null)} />)}
      </svg>
      {point !== null && point < count && <div className="chart-tooltip" style={{ left: Math.min(76, Math.max(2, x(point) / 10)) + '%' }}><strong>{labels[point]}</strong>{series.map((item, i) => <span key={item.label}>{item.label} · {chartPoints[i][point]}{item.unit}</span>)}</div>}
    </div> : <Empty icon="activity">No sensor readings for this batch yet.</Empty>}
  </section>
}

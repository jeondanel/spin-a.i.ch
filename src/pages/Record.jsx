import { useState } from 'react'
import Icon from '../components/Icon'
import { Badge } from '../components/ui'
import { dateLabel } from '../lib/formatDate'
import { batchDay, batchName, hours } from '../features/batches/batch'
import Gallery from '../features/photos/Gallery'
import Metric from '../features/dashboard/Metric'
import Trends from '../features/dashboard/Trends'

export default function Record({ batch, onBack, onOpen }) {
  const [tab, setTab] = useState('Chamber')
  const days = Math.floor(hours(batch) / 24)
  const growingPeriod = days === 0 ? 'Less than 1 day' : days + (days === 1 ? ' day' : ' days')
  const readings = batch.readings ?? []
  function average(sensor) {
    const values = readings.map((reading) => reading.values?.[sensor]).filter(Number.isFinite)
    return values.length ? (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1) : '—'
  }
  const outdoorHumidity = average('outdoor-humidity')
  const summaries = [
    ['calendar', 'Growing period', growingPeriod, '', ''],
    ['temperature', 'Avg chamber temp', average('chamber-temperature'), '°C', ''],
    ['droplet', 'Avg chamber humidity', average('chamber-humidity'), '%', ''],
    ['water', 'Avg water temp', average('water-temperature'), '°C', ''],
    ['reservoir', 'Reservoir / misting cycles', average('reservoir-level'), '%', Number.isFinite(batch.mistingCycles) ? batch.mistingCycles + ' misting cycles' : ''],
    ['sun', 'Outdoor average temp', average('outdoor-temperature'), '°C', outdoorHumidity === '—' ? '' : outdoorHumidity + '% RH'],
    ['photo', 'Photos / sensor readings', batch.photos.length + ' / ' + readings.length, '', ''],
  ]
  return (
    <>
      <button className="text-button back" onClick={onBack}><Icon name="back" size={16} /> Batches</button>
      <article className="card batch-record">
        <p>Batch record</p>
        <div className="inline">
          <h1>{batchName(batch)}</h1>
          <Badge tone={batch.status === 'Stopped' ? 'red' : 'green'}>{batch.status}</Badge>
        </div>
        <p>{dateLabel(batch.start)} – {dateLabel(batch.end)} · Day 1 to Day {batchDay(batch)}</p>
        <p>{batch.notes || 'No notes recorded.'}</p>
      </article>
      <section>
        <div className="section-heading"><h2>Batch Summary</h2></div>
        <div className="metric-grid">
          {summaries.map((item) => <Metric key={item[1]} data={[...item, '', 'green']} />)}
        </div>
      </section>
      <Trends tab={tab} setTab={setTab} title="Sensor Trends" readings={readings} />
      <section>
        <div className="section-heading"><h2>Batch Photos</h2></div>
        <Gallery photos={batch.photos} onOpen={onOpen} />
      </section>
    </>
  )
}

import { useRef } from 'react'
import Icon from '../components/Icon'
import { Badge, Button } from '../components/ui'
import { dateLabel } from '../lib/formatDate'
import { batchDay, batchName } from '../features/batches/batch'
import Camera from '../features/dashboard/Camera'
import Metric from '../features/dashboard/Metric'
import Trends from '../features/dashboard/Trends'
import { sensors, weather } from '../features/dashboard/sensorData'

function BatchHero({ batch, onAction }) {
  return (
    <article className="card batch-hero">
      <div className="hero-info">
        <span className="hero-icon"><Icon name="leaf" size={29} /></span>
        {batch ? (
          <div>
            <p className="eyebrow">Current Batch</p>
            <div className="inline">
              <h2>{batchName(batch)}</h2>
              <Badge>Day {batchDay(batch)} · Seedling to Harvest</Badge>
            </div>
            <p className="batch-meta"><Icon name="calendar" size={14} /> Started {dateLabel(batch.start)}</p>
          </div>
        ) : (
          <div>
            <h2>No batch is being monitored</h2>
            <p>Pre-cool the chamber and verify water temperature before starting a new spinach batch from seedling to harvest.</p>
          </div>
        )}
      </div>
      {batch ? (
        <div className="hero-actions">
          <Badge dot tone={batch.sample ? 'green' : 'neutral'}>{batch.sample ? 'Sensors connected' : 'Awaiting sensor data'}</Badge>
          <div className="inline">
            <Button icon="check" variant="primary" onClick={() => onAction('harvest')}>Mark as harvested</Button>
            <Button icon="stop" variant="danger" onClick={() => onAction('stop')}>Stop monitoring</Button>
          </div>
        </div>
      ) : (
        <Button icon="play" variant="primary" onClick={() => onAction('start')}>Start monitoring</Button>
      )}
    </article>
  )
}

function monitoringMetrics(batch) {
  if (!batch) {
    const [icon, label, value, unit, , group, tone] = sensors[3]
    return [[icon, label, value, unit, 'Ready for planting · Sample reading', group, tone]]
  }
  if (batch.sample) return sensors
  return sensors.map(([icon, label, , unit, , group, tone]) => [icon, label, '—', unit, 'Awaiting data', group, tone])
}

export default function Dashboard({ batch, pending, preview, session, signIn, tab, setTab, installed, installApp, onAction, onOpenPhoto, toggleRequest }) {
  const chartRef = useRef(null)

  function jumpToTrend(group) {
    setTab(group)
    chartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <>
      <div className="page-heading">
        <div><h1>Dashboard</h1><p>Spinach hydroponic monitoring</p></div>
        <div className="inline">
          <Badge tone="neutral">{preview ? 'Demo preview' : session}</Badge>
          {preview && <button className="text-button" onClick={signIn}>Sign in</button>}
        </div>
      </div>
      <BatchHero batch={batch} onAction={onAction} />
      <section>
        <div className="section-heading">
          <h2>{batch ? 'Chamber & Hydroponics' : 'Pre-Cooling Readiness'}</h2>
          {batch?.sample && <span className="section-meta">Sample sensor readings</span>}
        </div>
        <div className={batch ? 'metric-grid' : 'readiness'}>
          {monitoringMetrics(batch).map((data) => <Metric key={data[1]} data={data} onTrend={batch ? jumpToTrend : undefined} />)}
        </div>
      </section>
      <section>
        <div className="section-heading"><h2>Outdoor Weather</h2><span className="section-meta">Sample conditions</span></div>
        <div className="weather-grid">{weather.map((data) => <Metric key={data[1]} data={data} />)}</div>
      </section>
      {batch && (
        <>
          <Trends key={batch.id} tab={tab} setTab={setTab} sample={batch.sample} chartRef={chartRef} />
          <Camera batch={batch} pending={pending} onOpen={onOpenPhoto} toggleRequest={toggleRequest} />
        </>
      )}
      {!installed && (
        <button className="card install-banner" onClick={installApp}>
          <span className="icon-tile green"><Icon name="phone" /></span>
          <span><strong>Install SPIN-A.I.CH</strong><small>Open the dashboard from your home screen.</small></span>
          <Icon name="chevron" size={18} />
        </button>
      )}
    </>
  )
}

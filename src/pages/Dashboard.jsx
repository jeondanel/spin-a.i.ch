import Icon from '../components/Icon'
import { Badge, Button } from '../components/ui'
import { dateLabel } from '../lib/formatDate'
import { batchDay, batchName } from '../features/batches/batch'
import Camera, { CropAnalysis } from '../features/dashboard/Camera'
import Metric from '../features/dashboard/Metric'
import OutdoorWeather from '../features/dashboard/OutdoorWeather'
import Trends from '../features/dashboard/Trends'
import { latestReading, preCoolingSensors, sensors } from '../features/dashboard/sensorData'

function BatchHero({ batch, onAction }) {
  return (
    <article className="card batch-hero">
      <div className="hero-info">
        <span className="hero-icon"><Icon name="leaf" size={29} /></span>
        {batch ? (
          <div>
            <p className="eyebrow">Current Batch</p>
            <div className="inline batch-heading">
              <h2>{batchName(batch)}</h2>
              <Badge>Day {batchDay(batch)} · Seedling to Harvest</Badge>
            </div>
            <p className="batch-meta"><Icon name="calendar" size={14} /> Started {dateLabel(batch.start)}</p>
          </div>
        ) : (
          <div>
            <h2>No batch is being monitored</h2>
            <p>Check chamber temperature, humidity, and water temperature before starting a new spinach batch.</p>
          </div>
        )}
      </div>
      {batch ? (
        <div className="hero-actions">
          {!batch.readings?.length && <Badge dot tone="neutral">Awaiting sensor data</Badge>}
          <div className="inline batch-actions">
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

function monitoringMetrics(batch, readings) {
  return (batch ? sensors : preCoolingSensors).map(([icon, label, placeholder, unit, emptyHint, sensor, tone]) => {
    const value = latestReading(readings, sensor)
    return [icon, label, value ?? placeholder, unit, value === undefined ? emptyHint : '', sensor, tone]
  })
}

export default function Dashboard({ batch, tab, setTab, installed, installApp, onAction, onOpenPhoto, weather, readings, sample }) {
  return (
    <>
      <div className="page-heading dashboard-heading">
        <div><h1>Dashboard</h1><p>Spinach hydroponic monitoring</p></div>
      </div>
      <BatchHero batch={batch} onAction={onAction} />
      <section>
        <div className="section-heading monitoring-heading">
          <h2>{batch ? 'Chamber & Hydroponics' : 'Pre-Cooling Readiness'}</h2>
          {sample && <Badge tone="neutral">Sample readings</Badge>}
        </div>
        <div className={batch ? 'metric-grid' : 'readiness'}>
          {monitoringMetrics(batch, readings).map((data) => <Metric key={data[1]} data={data} linkToHistory />)}
        </div>
      </section>
      <OutdoorWeather {...weather} />
      <Trends key={batch?.id ?? 'pre-cooling'} tab={tab} setTab={setTab} readings={readings} sample={sample} />
      {batch
        ? <Camera batch={batch} onOpen={onOpenPhoto} previewReadings={sample ? readings : undefined} />
        : <CropAnalysis previewReadings={sample ? readings : undefined} standalone />}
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

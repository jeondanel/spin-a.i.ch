import Icon from '../../components/Icon'
import { Badge, Empty } from '../../components/ui'
import { dateTime } from '../../lib/formatDate'
import { Photo } from '../photos/Gallery'
import { latestReading, sensors } from './sensorData'

export function CropAnalysis({ photos = [], previewReadings, standalone = false }) {
  const analyzed = photos.find((photo) => photo.analysis)
  const photo = analyzed ?? photos[0]

  return (
    <article className="card crop-card analysis">
      <h3>Crop Growth Analysis</h3>
      {photo ? (
        <>
          <img className="analysis-photo" src={photo.image} alt="Spinach capture from the current batch" />
          {analyzed ? (
            <>
              <div className="analysis-title">
                <span className="icon-tile green"><Icon name="spark" /></span>
                <strong>{analyzed.stage || 'Crop assessment'}</strong>
                {analyzed.health && <Badge>{analyzed.health}</Badge>}
              </div>
              <p>{analyzed.analysis}</p>
            </>
          ) : <p>Latest batch photo · Awaiting analysis</p>}
        </>
      ) : previewReadings?.length ? (
        <div className={standalone ? 'analysis-preview analysis-preview-wide' : 'analysis-preview'}>
          <figure className="analysis-image">
            <img className="analysis-photo" src="/spinach-camera.jpg" alt="Young spinach growing in white hydroponic channels" />
            <figcaption>Example spinach photo</figcaption>
          </figure>
          <div>
            <Badge tone="neutral">Simulated sensor readings</Badge>
            <dl className="analysis-readings">
              {sensors.map(([, label, , unit, , id]) => (
                <div key={id}>
                  <dt>{label}</dt>
                  <dd>{latestReading(previewReadings, id) ?? '—'} <span>{unit}</span></dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      ) : <Empty icon="spark">No batch photo available for analysis yet.</Empty>}
    </article>
  )
}

export default function Camera({ batch, onOpen, previewReadings }) {
  const recent = batch.photos[0]

  return (
    <section>
      <div className="section-heading"><h2>Camera & Crop Growth</h2></div>
      <div className="card camera-bar">
        <span className="icon-tile green"><Icon name="camera" /></span>
        <div>
          <strong>Chamber camera</strong>
          <p>{recent ? 'Last capture ' + dateTime(recent.date) : 'No signal received'}</p>
        </div>
      </div>
      <div className="camera-grid">
        <article className="card crop-card">
          <h3>Recent Picture</h3>
          {recent ? <Photo photo={recent} onOpen={onOpen} /> : <Empty>No camera capture yet.</Empty>}
        </article>
        <CropAnalysis photos={batch.photos} previewReadings={previewReadings} />
      </div>
    </section>
  )
}

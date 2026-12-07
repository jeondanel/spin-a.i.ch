import Icon from '../../components/Icon'
import { Empty } from '../../components/ui'
import { sampleCurrentPhotos } from '../../data/photoPreview'
import { dateTime } from '../../lib/formatDate'
import { Photo } from '../photos/Gallery'

function CropAnalysis({ result }) {
  const fields = [
    ['Health', result?.health],
    ['Growth stage', result?.stage],
    ['Overall assessment', result?.summary],
  ].filter(([, value]) => typeof value === 'string' && value.trim())

  return (
    <article className="card crop-card analysis">
      <h3>Crop Growth Analysis</h3>
      {fields.length ? (
        <dl className="crop-assessment">
          {fields.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      ) : <Empty icon="spark">Waiting for an assessment from the crop model.</Empty>}
    </article>
  )
}

export default function Camera({ batch, onOpen, showPreview }) {
  const recent = batch?.photos[0]
  const analyzed = batch?.photos.find((photo) => !photo.sample && typeof photo.analysis === 'string' && photo.analysis.trim())
  const result = batch?.analysis ?? (analyzed && {
    health: analyzed.health,
    stage: analyzed.stage,
    summary: analyzed.analysis,
  })
  const picture = recent ?? (showPreview ? sampleCurrentPhotos[0] : null)

  return (
    <section>
      <div className="section-heading"><h2>Camera & Crop Growth</h2></div>
      {batch && (
        <div className="card camera-bar">
          <span className="icon-tile green"><Icon name="camera" /></span>
          <div>
            <strong>Chamber camera</strong>
            <p>{recent ? 'Last capture ' + dateTime(recent.date) : 'No signal received'}</p>
          </div>
        </div>
      )}
      <div className="camera-grid">
        <article className="card crop-card">
          <h3>Recent Picture</h3>
          {picture ? <Photo photo={picture} onOpen={onOpen} /> : <Empty>No camera capture yet.</Empty>}
        </article>
        <CropAnalysis result={result} />
      </div>
    </section>
  )
}

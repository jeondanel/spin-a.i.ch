import Icon from '../../components/Icon'
import { Badge, Empty } from '../../components/ui'
import { sampleCurrentPhotos } from '../../data/photoPreview'
import { dateTime } from '../../lib/formatDate'
import { Photo } from '../photos/Gallery'

const sampleAssessment = {
  health: 'Healthy foliage',
  stage: 'Vegetative growth',
  summary: 'The example spinach has evenly green leaves, new leaf growth, and no visible wilting.',
}

function assessmentFields(result) {
  return [
    ['Health', result?.health],
    ['Growth stage', result?.stage],
    ['Overall assessment', result?.summary],
  ].filter(([, value]) => typeof value === 'string' && value.trim())
}

function CropAnalysis({ result }) {
  const fields = assessmentFields(result)
  const sample = fields.length === 0

  return (
    <article className="card crop-card analysis">
      <div className="section-heading crop-assessment-heading">
        <h3>Crop Growth Analysis</h3>
        {sample && <Badge tone="neutral">Sample assessment</Badge>}
      </div>
      <dl className="crop-assessment">
        {(sample ? assessmentFields(sampleAssessment) : fields).map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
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

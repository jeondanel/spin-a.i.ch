import Icon from '../../components/Icon'
import { Badge, Empty } from '../../components/ui'
import { sampleCurrentPhotos } from '../../data/photoPreview'
import { dateTime } from '../../lib/formatDate'
import { batchDay } from '../batches/batch'
import { Photo } from '../photos/Gallery'

const sampleAssessment = {
  health: 'Healthy foliage',
  stage: 'Vegetative growth',
  summary: 'The example spinach has evenly green leaves, new leaf growth, and no visible wilting.',
}

const growthStages = ['Seedling', 'Vegetative', 'Harvest']

function CropAnalysis({ result, batch }) {
  const sample = ![result?.health, result?.stage, result?.summary].some((value) => typeof value === 'string' && value.trim())
  const { health, stage, summary } = sample ? sampleAssessment : result
  const currentStage = growthStages.findIndex((label) => stage?.toLowerCase().includes(label.toLowerCase()))

  return (
    <article className="card crop-card analysis">
      <h3>Crop Growth Analysis</h3>
      <div className="analysis-title">
        <span className="icon-tile green"><Icon name="spark" /></span>
        <div>
          <strong>{stage || 'Growth stage unavailable'}</strong>
          <p>{sample ? 'Sample assessment' : 'Model assessment'}{batch && ` · Day ${batchDay(batch)}`}</p>
        </div>
        {health && <Badge>{health}</Badge>}
      </div>
      {summary && <p>{summary}</p>}
      <div className="growth-steps" role="group" aria-label="Growth stages">
        {growthStages.map((label, index) => (
          <span key={label} className={index <= currentStage ? 'passed' : undefined} aria-current={index === currentStage ? 'step' : undefined}>{label}</span>
        ))}
      </div>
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
        <CropAnalysis result={result} batch={batch} />
      </div>
    </section>
  )
}

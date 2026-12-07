import Icon from '../../components/Icon'
import { Badge, Empty } from '../../components/ui'
import { dateTime } from '../../lib/formatDate'
import { Photo } from '../photos/Gallery'

export default function Camera({ batch, onOpen }) {
  const recent = batch.photos[0]
  const analyzed = batch.photos.find((photo) => photo.analysis)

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
        <article className="card crop-card analysis">
          <h3>Crop Growth Analysis</h3>
          {analyzed ? (
            <>
              <img className="analysis-photo" src={analyzed.image} alt="Spinach capture used for this crop assessment" />
              <div className="analysis-title">
                <span className="icon-tile green"><Icon name="spark" /></span>
                <strong>{analyzed.stage || 'Crop assessment'}</strong>
                {analyzed.health && <Badge>{analyzed.health}</Badge>}
              </div>
              <p>{analyzed.analysis}</p>
            </>
          ) : (
            <figure className="analysis-example">
              <img className="analysis-photo" src="/spinach-camera.jpg" alt="Example photo of spinach growing in hydroponic channels" />
              <figcaption><Badge tone="neutral">Example photo</Badge> No crop analysis yet.</figcaption>
            </figure>
          )}
        </article>
      </div>
    </section>
  )
}

import Icon from '../../components/Icon'
import { Badge, Empty } from '../../components/ui'
import { dateTime } from '../../lib/formatDate'
import { batchDay } from '../batches/batch'
import { Photo } from '../photos/Gallery'

export default function Camera({ batch, onOpen }) {
  const recent = batch.photos[0]
  return <section><div className="section-heading"><h2>Camera & Crop Growth</h2></div>
    <div className="card camera-bar"><span className="icon-tile green"><Icon name="camera" /></span><div><strong>Chamber camera</strong><p><span className={'status-dot ' + (batch.sample ? '' : 'offline')} />Camera {batch.sample ? 'online · Last seen ' + (recent ? dateTime(recent.date) : 'unknown') : 'offline · No signal received'}</p></div></div>
    <div className="camera-grid">
      <article className="card crop-card"><h3>Recent Picture</h3>{recent ? <Photo photo={recent} onOpen={onOpen} /> : <Empty>No camera capture yet.</Empty>}</article>
      <article className="card crop-card analysis"><h3>Crop Growth Analysis</h3>{recent ? <><div className="analysis-title"><span className="icon-tile green"><Icon name="spark" /></span><div><strong>{recent.stage}</strong><p>Sample AI assessment · Day {batchDay(batch)}</p></div><Badge>{recent.health}</Badge></div><p>Leaf color and canopy development are consistent with healthy spinach growth.</p><div className="growth-steps"><span className="passed">Seedling</span><span className="passed">Vegetative</span><span>Harvest</span></div></> : <Empty icon="spark">Crop analysis appears after the first capture.</Empty>}</article>
    </div>
  </section>
}
